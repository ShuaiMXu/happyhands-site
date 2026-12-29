import { setupLiquidNavigation } from "../../packages/ui/liquid-navigation";
import { resourceTools } from "../../packages/ui/resource-navigation";
import "../../components/resource-skeleton.css";

// Keep the HTML cards usable until the visitor approaches or activates the feed.
let reactRuntime;
const runtime = () => reactRuntime ??= Promise.all([import("react"), import("react-dom/client")])
  .catch(error => { reactRuntime = undefined; throw error; });

// Only decorate the static covers. The enhanced directory owns its own images.
function watchStaticCovers(root, lang, signal) {
  const selector = ".feed-art > img";
  const settle = ({ target: image }) => {
    if (!image.matches?.(selector)) return;
    image.parentElement.querySelector(".resource-cover-pending")?.remove();
    if (image.naturalWidth) return;
    const unavailable = document.createElement("span");
    unavailable.className = "resource-cover-unavailable";
    unavailable.textContent = lang === "zh" ? "暂无封面" : "No cover available";
    image.replaceWith(unavailable);
  };
  root.addEventListener("load", settle, { capture: true, signal });
  root.addEventListener("error", settle, { capture: true, signal });
  for (const image of root.querySelectorAll(selector)) {
    if (image.complete) {
      settle({ target: image });
      continue;
    }
    const placeholder = document.createElement("span");
    placeholder.className = "resource-skeleton-paint resource-cover-pending";
    placeholder.setAttribute("aria-hidden", "true");
    image.after(placeholder);
  }
  signal.addEventListener("abort", () => {
    root.querySelectorAll(".feed-art > .resource-cover-pending").forEach(node => node.remove());
  }, { once: true });
}

export function setupResourceFeed(root, previous = {}) {
  const controller = new AbortController();
  const lang = root.querySelector("[data-feed-lang]").dataset.feedLang;
  watchStaticCovers(root, lang, controller.signal);
  const tabs = [...root.querySelectorAll("[data-feed-tab]")];
  const mounts = new Map();
  const states = structuredClone(previous.states || {});
  const isTool = id => resourceTools.some(tool => tool.id === id);
  let tools, toolRender, observer, selected = 0;
  let active = tabs.some(tab => tab.dataset.feedTab === previous.active)
    ? previous.active
    : tabs[0].dataset.feedTab;

  const hydrate = async (id, request) => {
    const tool = isTool(id);
    try {
      const [[{ default: React }, { createRoot }], module] = await Promise.all([
        runtime(),
        tool ? import("../../packages/ui/ResourceToolPanels") : import("../../components/ResourceDirectory"),
      ]);
      if (controller.signal.aborted || selected !== request) return;
      if (tool) {
        tools ??= createRoot(root.querySelector("[data-feed-tools]"));
        toolRender ??= active => tools.render(React.createElement(module.ResourceToolPanels, { active, lang, tabPrefix: "feed" }));
        toolRender(active);
      } else if (!mounts.has(id)) {
        const panel = root.querySelector("#feed-panel-" + id);
        const fallback = [...panel.childNodes];
        const containsFallback = node => node instanceof Node && fallback.some(child => child.contains(node));
        const enhanced = document.createElement("div");
        enhanced.hidden = true;
        enhanced.dataset.feedEnhanced = "";
        panel.append(enhanced);
        const mount = createRoot(enhanced);
        const reveal = () => {
          if (controller.signal.aborted || !enhanced.hidden || containsFallback(document.activeElement)) return;
          for (const node of fallback) node.remove();
          enhanced.hidden = false;
          panel.removeEventListener("focusout", onFocusOut);
        };
        const onFocusOut = event => {
          if (!containsFallback(event.relatedTarget)) queueMicrotask(reveal);
        };
        mount.render(React.createElement(module.ResourceDirectory, {
          section: id, lang, embedded: true, initialState: states[id],
          onStateChange: state => { states[id] = state; },
          onCatalogReady: () => {
            if (controller.signal.aborted) return;
            // Never replace a live fallback link mid-interaction. In particular,
            // the expanded catalog may not include the same card on page one.
            panel.addEventListener("focusout", onFocusOut, { signal: controller.signal });
            reveal();
          },
        }));
        mounts.set(id, mount);
      }
    } catch {
      if (controller.signal.aborted || selected !== request || !tool || tools) return;
      // Keep the standalone tool reachable if its enhancement cannot load.
      const item = resourceTools.find(entry => entry.id === id);
      const panel = root.querySelector("#feed-panel-" + id);
      if (panel) {
        const link = document.createElement("a");
        link.href = item.href + "?lang=" + encodeURIComponent(lang) + (id === "review" ? "&mode=review" : "");
        link.textContent = lang === "zh" ? item.zh : item.en;
        panel.replaceChildren(link);
      }
    }
  };

  const activate = (id, defer = false) => {
    active = id;
    const request = ++selected;
    for (const tab of tabs) {
      const current = tab.dataset.feedTab === id;
      tab.setAttribute("aria-selected", String(current));
      tab.tabIndex = current ? 0 : -1;
      const panel = root.querySelector("#feed-panel-" + tab.dataset.feedTab);
      if (panel) panel.hidden = !current;
    }
    if (toolRender && !isTool(id)) toolRender(id);
    if (!defer) { observer?.disconnect(); void hydrate(id, request); }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(tab.dataset.feedTab), { signal: controller.signal });
    tab.addEventListener("keydown", event => {
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      activate(tabs[next].dataset.feedTab);
      tabs[next].focus();
    }, { signal: controller.signal });
  });

  const feed = root.querySelector("[data-feed-lang]");
  const defer = !previous.active && !isTool(active) && typeof IntersectionObserver === "function";
  activate(active, defer);
  if (defer) {
    const initial = selected;
    observer = new IntersectionObserver(entries => {
      if (!controller.signal.aborted && selected === initial && entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        void hydrate(active, selected);
      }
    }, { rootMargin: "120px 0px" });
    observer.observe(feed);
  }
  const disposeLiquid = setupLiquidNavigation(root.querySelector(".hh-resource-navigation"));
  const dispose = () => {
    controller.abort();
    observer?.disconnect();
    disposeLiquid();
    for (const mount of mounts.values()) mount.unmount();
    tools?.unmount();
  };
  dispose.snapshot = () => ({ active, states: structuredClone(states) });
  return dispose;
}
