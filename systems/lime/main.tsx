import { portalFooter } from "../../apps/portal/render-footer.js";
import "../../packages/ui/pinui/site-footer.css";
import { Button, Textarea } from "../../packages/ui";
import { Select } from "../../packages/ui/Select";
import { Card, CardContent, CardDescription, CardHeader } from "../../packages/ui/shadcn/card";
import { DesignHowLibrary } from "../../components/DesignHowLibrary";
import { SystemDocumentLink } from "../../components/DesignSystemDocumentation";
import { applySiteMetadata } from "../../packages/ui/site-seo";
import { SiteHeader } from "../../packages/ui/SiteHeader";
import { useSitePreferences } from "../../packages/ui/useSitePreferences";
import React, { useId, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../packages/design-tokens/happyhands.css";
import "../../packages/ui/components.css";
import "../../packages/ui/site-layout.css";
import "../../packages/ui/system-page.css";
import "../../packages/ui/owned-ui.css";
import "../../packages/ui/system-embed";

function App() {
  const { lang, dark, toggleLanguage, toggleTheme } = useSitePreferences();
  const t = (zh: string, en: string) => (lang === "zh" ? zh : en);
  const modeId = useId();
  const [mode, setMode] = useState("existing");
  const [notice, setNotice] = useState("");
  React.useEffect(() => {
    applySiteMetadata("lime", lang);
  }, [lang]);

  const prompt = t(
    `${mode === "existing" ? "将本项目的一个明确页面逐步对齐 Lime。" : "在本项目中用 Lime 构建第一个页面。"}先读取 https://design.how/r/lime/skill.json 与 https://design.how/r/lime/registry.json，检查项目技术栈和已有规范。保留用户已批准的品牌、业务行为、文案与数据，不重置其他应用。确认 React、Tailwind 与 shadcn 兼容后，用项目包管理器添加 https://design.how/r/lime/theme.json；遵循实际安装输出导入样式，在约定根节点设置 lime 作用域并配置 LimePortalProvider。先读取 https://design.how/systems/lime/components/<name>.md，再添加 https://design.how/r/lime/<name>.json；整屏可选 home、assistant-approval、assistant-alert、settings-rules、split-request。只在主要操作使用黄绿色，不把它铺满页面；涉及资金与自主权限时先确认真实范围，不编造金额、收款人或批准。按 https://design.how/r/lime/lint.json 配置检查，并验证深浅色、中英文、390/768/1280px、键盘焦点、错误恢复与既有流程。记录来源版本、改动和剩余限制。复制指令不会安装、执行或部署。`,
    `${mode === "existing" ? "Migrate one agreed screen in this project to Lime." : "Build the first screen in this project with Lime."} Read https://design.how/r/lime/skill.json and https://design.how/r/lime/registry.json first. Inspect the stack and existing rules, preserving approved branding, behavior, copy and data. After checking React, Tailwind and shadcn compatibility, add https://design.how/r/lime/theme.json with the project package manager. Follow its actual output to import styles, scope the agreed root with lime, and configure LimePortalProvider. Read https://design.how/systems/lime/components/<name>.md before adding https://design.how/r/lime/<name>.json. Screen blocks include home, assistant-approval, assistant-alert, settings-rules and split-request. Reserve lime for the main action. Confirm real scope for financial or autonomous actions; never invent amounts, recipients or approvals. Configure checks from https://design.how/r/lime/lint.json and verify both themes, languages, 390/768/1280px, keyboard focus, recovery and existing workflows. Record source versions, changes and limits. Copying does not install, execute or deploy anything.`,
  );

  const setupCard = (
    <Card id="adopt" className="system-setup-card">
      <CardHeader>
        <h3>{t("AI 接入指令", "AI setup prompt")}</h3>
        <CardDescription>
          {t(
            "先核对项目兼容性和已有品牌，再按页面采用组件。以下指令供你正在使用的 AI 代理读取。",
            "Check compatibility and existing branding before adopting components screen by screen. Use this prompt with your own coding agent.",
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="system-setup-stack">
        <div className="system-setup-field">
          <label htmlFor={modeId}>{t("接入方式", "Setup mode")}</label>
          <Select
            id={modeId}
            value={mode}
            onChange={(event) => {
              setMode(event.target.value);
              setNotice("");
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
            readOnly
            value={prompt}
            rows={10}
          />
        </label>
        <div className="system-setup-actions">
          <Button
            variant="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                setNotice(t("接入指令已复制。", "Setup prompt copied."));
              } catch {
                setNotice(
                  t(
                    "无法复制，请手动选择上方指令。",
                    "Copy unavailable. Select the prompt manually.",
                  ),
                );
              }
            }}
          >
            {t("复制接入指令", "Copy setup prompt")}
          </Button>
          <SystemDocumentLink
            href="https://design.how/r/lime/skill.json"
            target="_blank"
            rel="noreferrer"
          >
            {t("查看上游 Skill", "Upstream Skill")}
          </SystemDocumentLink>
          <span role="status" className="system-setup-status">{notice}</span>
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
            system="lime"
            lang={lang}
            standalone
            description={t(
              "面向消费类应用与个人助手。白页面、暖灰表面与青柠主操作色承载关键动作。",
              "For consumer apps and personal assistants. White pages, warm-grey surfaces and one acid-lime accent for the main action.",
            )}
            useCase={t("个人助手与消费类应用", "Personal assistants and consumer apps")}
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
