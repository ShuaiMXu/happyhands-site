import React, { useMemo } from 'react';
import { Badge } from '../packages/ui/shadcn/badge';
import { Card, CardContent, CardHeader } from '../packages/ui/shadcn/card';
import { HistorySafeFrame } from '../packages/ui/HistorySafeFrame';
import { SolidControlHost } from '../packages/ui/SolidControlHost';
import { designDemoTheme, designTokenLookup, type DemoTheme } from './design-demo-theme';
import { parseDesignDocument } from './designmd-document';
import { designDocumentComponents } from './designmd-components';
import { mountDesignSample } from './DesignSample.solid';
import { buildOriginalComponentPreview, designSampleFamily, designSampleTokens, type ReferenceComponent } from './reference-component-preview';
import type { ReferenceSystem } from './ReferenceSpecimen';

function formatSpecimenRules(description: string) {
  const lines = description
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  const pairs = lines.length > 0 && lines.every(line => /^[\w-]+:\s*.+$/.test(line));
  if (!pairs) return <p className="reference-component-rules">{description}</p>;
  return (
    <dl className="reference-component-tokens">
      {lines.map((line, index) => {
        const idx = line.indexOf(':');
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        return (
          <div key={`${key}-${index}`}>
            <dt>{key}</dt>
            <dd><code>{val}</code></dd>
          </div>
        );
      })}
    </dl>
  );
}

function ComponentSpecimen({ component, theme, system, lang, getToken, referenceName, sourceHref }: {
  component: ReferenceComponent;
  theme: DemoTheme;
  referenceName?: string;
  sourceHref?: string;
  getToken: ReturnType<typeof designTokenLookup>;
  system?: ReferenceSystem;
  lang: string;
}) {
  const family = designSampleFamily(component);
  const zh = lang === 'zh';
  return (
    <article className="reference-component-item" data-specimen-family={family}>
      <Card className="reference-component" size="sm">
        <CardHeader className="reference-component-head">
          <div className="reference-component-title">
            <h4>{component.name}</h4>
            <Badge variant="secondary">{family}</Badge>
          </div>
          {component.role && component.role !== component.name && (
            <p className="reference-component-role">{component.role}</p>
          )}
        </CardHeader>
        <CardContent className="reference-component-body">
          {family === 'original' ? (
            <HistorySafeFrame title={`${component.name} ${zh ? '原始示例' : 'original example'}`}
              srcDoc={buildOriginalComponentPreview(component, system)} sandbox="" loading="lazy"
              tabIndex={-1} referrerPolicy="no-referrer" data-kind="source" />
          ) : (
            <SolidControlHost mount={mountDesignSample} value={{ specimen: component, theme, lang, family, referenceName, sourceHref, tokens: designSampleTokens(component, getToken) }} />
          )}
          {component.description && formatSpecimenRules(component.description)}
        </CardContent>
      </Card>
    </article>
  );
}

export function DesignComponentSpecimens({ markdown = '', system, lang, headingId, referenceName, sourceHref }: {
  markdown?: string;
  system?: ReferenceSystem;
  lang: string;
  headingId?: string;
  referenceName?: string;
  sourceHref?: string;
}) {
  const components = useMemo(() => system?.components?.length
    ? system.components
    : designDocumentComponents(markdown), [markdown, system]);
  const getToken = useMemo(() => designTokenLookup(parseDesignDocument(markdown).frontmatter), [markdown]);
  const theme = useMemo(() => designDemoTheme(markdown, system), [markdown, system]);
  const zh = lang === 'zh';
  if (!components.length) return null;
  return (
    <section className="reference-component-section">
      <header className="reference-section-head">
        <h3 id={headingId}>{zh ? '组件' : 'Components'} <span>{components.length}</span></h3>
        <p>{zh
          ? '使用共享组件演示常见状态，样式取自可读取的设计令牌。'
          : 'Shared components demonstrate common states with available design tokens.'}
        </p>
      </header>
      <div className="reference-component-grid">
        {components.map((component, index) => (
          <ComponentSpecimen key={`${component.name}-${index}`} component={component}
            theme={theme} system={system} lang={lang} getToken={getToken} referenceName={referenceName} sourceHref={sourceHref} />
        ))}
      </div>
    </section>
  );
}
