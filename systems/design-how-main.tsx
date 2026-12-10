import { portalFooter } from "../apps/portal/render-footer.js";
import "../packages/ui/pinui/site-footer.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { SiteHeader } from "../packages/ui/SiteHeader";
import { useSitePreferences } from "../packages/ui/useSitePreferences";
import {
  DesignHowLibrary,
  designHowSystems,
} from "../components/DesignHowLibrary";
import "../packages/design-tokens/happyhands.css";
import "../packages/ui/components.css";
import "../packages/ui/site-layout.css";
import "../packages/ui/system-page.css";
import "../packages/ui/owned-ui.css";
function App() {
  const { lang, dark, toggleTheme, toggleLanguage } = useSitePreferences();
  const system = location.pathname.replace(/^\/en\//, "/").split("/")[2];
  const data = designHowSystems.find((s) => s.id === system);
  if (!data)
    return (
      <main>
        <h1>{lang === "zh" ? "找不到设计系统" : "Design system not found"}</h1>
        <a href="/components/?provider=systems">
          {lang === "zh" ? "浏览设计系统" : "Browse design systems"}
        </a>
      </main>
    );
  return (
    <>
      <SiteHeader
        lang={lang}
        dark={dark}
        onTheme={toggleTheme}
        onLanguage={toggleLanguage}
      />
      <div className="system-landing">
        <main className="design-how-page" id="main-content">
          <div id="preview">
            <DesignHowLibrary system={system} lang={lang} standalone />
          </div>
        </main>
      </div>
      <footer
        className="hh-catalog-footer"
        dangerouslySetInnerHTML={{ __html: portalFooter(lang) }}
      />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
