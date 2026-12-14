import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript-compiler';

function hooks() {
  let cursor=0,queued=[];const slots=[];
  const api={
    useState(init){const i=cursor++;if(!(i in slots))slots[i]=typeof init==='function'?init():init;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v}]},
    useRef(init){const i=cursor++;return slots[i] ||= {current:init}},
    useEffect(callback,deps){const i=cursor++;if(!slots[i]||deps.some((d,j)=>d!==slots[i].deps[j])){queued.push(()=>{slots[i]?.cleanup?.();slots[i]={deps,cleanup:callback()}})}},
    createElement(type,props,...children){return {type,props:{...props,children}}},Fragment:'fragment'
  };
  return {api,slots,render(fn){cursor=0;return fn()},flush(){const work=queued;queued=[];work.forEach(f=>f())},dispose(){slots.forEach(s=>s?.cleanup?.())}};
}
function loadTS(path,context,imports) {
  context.exports={};context.require=name=>{assert.ok(name in imports,`unexpected import ${name}`);return imports[name]};
  vm.createContext(context);
  const result=ts.transpileModule(fs.readFileSync(path,'utf8'),{fileName:path,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022}});
  assert.deepEqual(result.diagnostics,[]);vm.runInContext(result.outputText,context);return context.exports;
}
function preferenceHarness(search,options) {
  const h=hooks(),listeners=new Map(),parent={};let stored='en';
  const context={URLSearchParams,location:{search,origin:'http://localhost'},
    document:{documentElement:{dataset:{},style:{}}},
    window:{parent,addEventListener:(t,fn)=>listeners.set(t,fn),removeEventListener:t=>listeners.delete(t)},
    matchMedia:()=>({addEventListener(){},removeEventListener(){}})};
  const {useSitePreferences}=loadTS('packages/ui/useSitePreferences.ts',context,{
    react:h.api,'./site-preferences':{readLanguage:()=>stored,readTheme:()=> 'light',savePreference:(_,v)=>{stored=v}}
  });
  const render=()=>{const value=h.render(()=>useSitePreferences(options));h.flush();return value};
  return {render,context,listeners,get stored(){return stored},send(data,source=parent,origin='http://localhost'){listeners.get('message')?.({source,origin,data})},dispose:h.dispose};
}
test('embedded host language wins initially and updates without changing global preference',()=>{
  const h=preferenceHarness('?embedded=1&lang=zh',{embeddedLanguage:true});
  assert.equal(h.render().lang,'zh');
  h.send({type:'hh:tool-language',lang:'en'});assert.equal(h.render().lang,'en');
  h.send({type:'hh:tool-language',lang:'zh'});assert.equal(h.render().lang,'zh');
  h.listeners.get('storage')();assert.equal(h.render().lang,'zh');
  for(const [data,source,origin] of [[{type:'hh:tool-language',lang:'fr'},h.context.window.parent,'http://localhost'],[{type:'hh:tool-language',lang:'en'},{},'http://localhost'],[{type:'hh:tool-language',lang:'en'},h.context.window.parent,'https://other.example']]){
    h.send(data,source,origin);assert.equal(h.render().lang,'zh');
  }
  assert.equal(h.stored,'en','host synchronization does not overwrite global language');
  h.dispose();assert.equal(h.listeners.size,0);
});
test('standalone and other hook consumers retain existing preference semantics',()=>{
  for(const [search,options] of [['?lang=zh',{embeddedLanguage:true}],['?embedded=1&lang=zh',undefined],['?embedded=1&lang=invalid',{embeddedLanguage:true}]]){
    const h=preferenceHarness(search,options);assert.equal(h.render().lang,'en');h.dispose();
  }
});
test('shared host sends language on load/update while keeping frame URL and agent stable',()=>{
  const h=hooks(),messages=[];
  const {ResourceToolPanels}=loadTS('packages/ui/ResourceToolPanels.tsx',{URLSearchParams,location:{search:'?agent=dsh',origin:'http://localhost'}},{
    react:{...h.api,default:h.api},'./HistorySafeFrame':{HistorySafeFrame:'iframe'},'./frame-sizing':{autoSizeFrame:()=>()=>{}},
    './resource-navigation':{resourceTools:[{id:'setup',href:'/apps/setup/',zh:'接入详情',en:'Setup details'}]}
  });
  function render(lang,active='setup'){
    const root=ResourceToolPanels({lang,active});const component=root.props.children[0][0];
    return h.render(()=>component.type(component.props));
  }
  let tree=render('zh');let frame=tree.props.children[0];
  assert.equal(frame.props.src,'/apps/setup/?embedded=1&lang=zh&agent=dsh');
  frame.props.ref.current={contentWindow:{postMessage:(data,origin)=>messages.push({data,origin})}};h.flush();
  frame.props.onLoad();assert.ok(messages.some(m=>m.data.type==='hh:tool-language'&&m.data.lang==='zh'));
  tree=render('en');h.flush();assert.equal(tree.props.children[0].props.src,frame.props.src);
  assert.equal(messages.at(-1).data.lang,'en');assert.equal(messages.at(-1).origin,'http://localhost');
  tree=render('zh','design-md');h.flush();assert.equal(tree.props.hidden,true);assert.equal(messages.at(-1).data.lang,'zh');
  tree.props.children[0].props.onLoad();assert.equal(messages.at(-1).data.lang,'zh');h.dispose();
});
