import { portalFooter } from "../../apps/portal/render-footer.js";
import "../../packages/ui/pinui/site-footer.css";
import { Button, Textarea } from "../../packages/ui";
import { Select } from "../../packages/ui/Select";
import { Card, CardContent, CardDescription, CardHeader } from "../../packages/ui/shadcn/card";
import { DesignHowLibrary } from "../../components/DesignHowLibrary";
import { SystemDocumentLink } from "../../components/DesignSystemDocumentation";
import { applySiteMetadata } from "../../packages/ui/site-seo";
import { useSitePreferences } from "../../packages/ui/useSitePreferences";
import { SiteHeader } from "../../packages/ui/SiteHeader";
import React, { useId, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../packages/design-tokens/happyhands.css";
import "../../packages/ui/components.css";
import "../../packages/ui/site-layout.css";
import "../../packages/ui/system-page.css";
import "../../packages/ui/owned-ui.css";
// @ts-ignore The catalog prompt is shared with the plain-JS portal.
import { quartzPrompt } from "../../apps/portal/design-systems.js";
import "../../packages/ui/system-embed";

function App() {
  const { lang, dark, toggleLanguage, toggleTheme } = useSitePreferences();
  const modeId = useId();
  const [existing, setExisting] = useState(true);
  const [status, setStatus] = useState("");
  React.useEffect(() => {
    applySiteMetadata("quartz", lang);
  }, [lang]);
  const t = (cn: string, en: string) => (lang === "zh" ? cn : en);
  const prompt = quartzPrompt(lang, existing);

  const setupCard = (
    <Card id="adopt" className="system-setup-card">
      <CardHeader>
        <h3>{t("AI 接入指令", "AI setup prompt")}</h3>
        <CardDescription>
          {t(
            "需要 React、Tailwind 和兼容的 shadcn 配置。先检查技术栈与已有品牌，再逐页迁移。复制指令不会安装或执行命令。",
            "Requires React, Tailwind and compatible shadcn configuration. Check the stack and existing brand before migrating screen by screen. Copying does not install or execute anything.",
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="system-setup-stack">
        <div className="system-setup-field">
          <label htmlFor={modeId}>{t("接入方式", "Setup mode")}</label>
          <Select
            id={modeId}
            value={existing ? "existing" : "new"}
            onChange={(e) => {
              setExisting(e.target.value === "existing");
              setStatus("");
            }}
          >
            <option value="existing">{t("已有项目", "Existing project")}</option>
            <option value="new">{t("新项目", "New project")}</option>
          </Select>
        </div>
        <label className="system-setup-field">
          <span>{t("接入指令", "Setup prompt")}</span>
          <Textarea
            aria-label={t("接入指令", "Setup prompt")}
            value={prompt}
            readOnly
            rows={10}
          />
        </label>
        <div className="system-setup-actions">
          <Button
            variant="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                setStatus(t("已复制接入指令。", "Setup prompt copied."));
              } catch {
                setStatus(
                  t(
                    "复制失败，请手动选择指令。",
                    "Copy unavailable. Select the prompt manually.",
                  ),
                );
              }
            }}
          >
            {t("复制接入指令", "Copy setup prompt")}
          </Button>
          <SystemDocumentLink href="https://design.how/r/quartz/skill.json" target="_blank" rel="noreferrer">
            {t("查看上游 Skill", "Upstream Skill")}
          </SystemDocumentLink>
          <span role="status" className="system-setup-status">{status}</span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <a className="skip" href="#main-content">
        {t("跳到内容", "Skip to content")}
      </a>
      <SiteHeader
        lang={lang}
        dark={dark}
        onTheme={toggleTheme}
        onLanguage={toggleLanguage}
      />
      <div className="system-landing">
        <main className="design-how-page" id="main-content">
          <DesignHowLibrary
            system="quartz"
            lang={lang}
            standalone
            description={t(
              "黑白底盘配五种柔和语义色，面向 AI 支持产品与 Agent 控制台，涵盖工具审批、运行追踪与代理会话。",
              "A black-and-white chassis with five muted semantic hues for AI products and agent consoles, covering tool approvals, run traces and agent sessions.",
            )}
            useCase={t("AI 工作流与专业工具", "AI workflows and professional tools")}
            setupSection={setupCard}
          />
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
