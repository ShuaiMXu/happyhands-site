import React from "react";
import { Badge } from "../packages/ui/shadcn/badge";
import { DesignComponentSpecimens } from "./DesignComponentSpecimens";
import type { ReferenceComponent } from "./reference-component-preview";

export type ReferenceSystem = {
  description?: string;
  northStar?: string;
  similar?: unknown;
  theme?: string;
  typeScale?: {
    role: string;
    size: number;
    lineHeight?: number;
    letterSpacing?: number;
  }[];
  surfaces?: { hex: string; name: string; level: number; purpose: string }[];
  elevation?: { element: string; style: string }[];
  elevationPhilosophy?: string;
  imagery?: string;
  layout?: string;
  customSections?: { title: string; content: string }[];
  colors?: { hex: string; name: string; role: string; group?: string }[];
  typography?: {
    family: string;
    weight: string;
    sizes: string;
    lineHeight: string;
    letterSpacing?: string;
    substitute?: string;
    role?: string;
  }[];
  spacing?: {
    baseUnit?: number;
    density?: string;
    pageMaxWidth?: string;
    sectionGap?: string;
    cardPadding?: string;
    elementGap?: string;
    radius?: Record<string, string>;
  };
  components?: ReferenceComponent[];
  dos?: string[];
  donts?: string[];
};

type SimilarItem = { business?: string; name?: string; why?: string; description?: string };

function parseSimilar(similar: unknown): SimilarItem[] | null {
  if (!Array.isArray(similar) || !similar.length) return null;
  const items = similar.filter(
    (entry): entry is SimilarItem =>
      Boolean(entry && typeof entry === "object" && ("business" in entry || "name" in entry || "why" in entry)),
  );
  return items.length ? items : null;
}

export function ReferenceSpecimen({
  system,
  lang,
  referenceName,
  sourceHref,
}: {
  system: ReferenceSystem;
  lang: string;
  referenceName?: string;
  sourceHref?: string;
}) {
  const zh = lang === "zh";
  const hasColors = Boolean(system.colors?.length || system.surfaces?.length);
  const hasTypography = Boolean(system.typography?.length || system.typeScale?.length);
  const hasSpacing = Boolean(system.spacing || system.elevation?.length || system.elevationPhilosophy);
  const hasComponents = Boolean(system.components?.length);
  const hasLayout = Boolean(system.layout || system.imagery || system.dos?.length || system.donts?.length);
  const similarItems = parseSimilar(system.similar);

  const navItems: [string, string][] = [
    ...(hasColors ? [["reference-colors", zh ? "颜色与表面" : "Colors & surfaces"] as [string, string]] : []),
    ...(hasTypography ? [["reference-typography", zh ? "字体与字阶" : "Typography"] as [string, string]] : []),
    ...(hasSpacing ? [["reference-spacing", zh ? "间距与层次" : "Spacing & elevation"] as [string, string]] : []),
    ...(hasComponents ? [["reference-components", zh ? "组件" : "Components"] as [string, string]] : []),
    ...(hasLayout ? [["reference-layout", zh ? "布局与规则" : "Layout & guidelines"] as [string, string]] : []),
  ];

  return (
    <div className="reference-specimen">
      {(system.description || system.northStar) && (
        <div className="reference-overview">
          {(system.northStar || system.theme) && (
            <div className="reference-overview-head">
              {system.northStar && <p className="reference-north-star">{system.northStar}</p>}
              {system.theme && <Badge variant="secondary">{system.theme}</Badge>}
            </div>
          )}
          {system.description && <p>{system.description}</p>}
        </div>
      )}

      {navItems.length > 1 && (
        <nav
          className="reference-section-nav"
          aria-label={zh ? "规范目录" : "Guideline sections"}
        >
          {navItems.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      )}

      {!!system.colors?.length && (
        <section className="reference-block">
          <h3 id="reference-colors">{zh ? "颜色" : "Color palette"}</h3>
          <div className="reference-swatches">
            {system.colors.map((c, i) => (
              <div className="reference-swatch-card" key={i}>
                <div
                  className="reference-swatch"
                  style={{
                    background: /^#[\da-f]{3,8}$/i.test(c.hex) ? c.hex : undefined,
                  }}
                />
                <div className="reference-swatch-meta">
                  <strong>{c.name}</strong>
                  <code>{c.hex}</code>
                </div>
                {c.role && <p>{c.role}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {!!system.surfaces?.length && (
        <section className="reference-block">
          <h3 id={!system.colors?.length ? "reference-colors" : undefined}>
            {zh ? "表面层级" : "Surfaces"}
          </h3>
          <div className="reference-swatches">
            {system.surfaces.map((surface, i) => (
              <div className="reference-swatch-card" key={i}>
                <div
                  className="reference-swatch"
                  style={{
                    background: /^#[\da-f]{3,8}$/i.test(surface.hex) ? surface.hex : undefined,
                  }}
                />
                <div className="reference-swatch-meta">
                  <strong>{surface.name}</strong>
                  <code>{surface.hex}</code>
                </div>
                <p>{surface.purpose}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {!!system.typography?.length && (
        <section className="reference-block">
          <h3 id="reference-typography">{zh ? "字体" : "Typography"}</h3>
          <div className="reference-font-grid">
            {system.typography.map((f, i) => (
              <div className="reference-panel reference-font" key={i}>
                <div className="reference-font-head">
                  <strong>{f.family}</strong>
                  <span
                    className="reference-font-sample sample-type"
                    style={{ fontFamily: `${f.family}, ${f.substitute || "sans-serif"}` }}
                  >
                    Aa 字 01
                  </span>
                </div>
                {f.role && <p>{f.role}</p>}
                <dl>
                  <div>
                    <dt>{zh ? "字重" : "Weight"}</dt>
                    <dd>{f.weight}</dd>
                  </div>
                  <div>
                    <dt>{zh ? "字号" : "Sizes"}</dt>
                    <dd>{f.sizes}</dd>
                  </div>
                  <div>
                    <dt>{zh ? "行高" : "Line height"}</dt>
                    <dd>{f.lineHeight}</dd>
                  </div>
                  {f.letterSpacing && (
                    <div>
                      <dt>{zh ? "字距" : "Letter spacing"}</dt>
                      <dd>{f.letterSpacing}</dd>
                    </div>
                  )}
                  {f.substitute && (
                    <div>
                      <dt>{zh ? "替代字体" : "Fallback"}</dt>
                      <dd>{f.substitute}</dd>
                    </div>
                  )}
                </dl>
              </div>
            ))}
          </div>
        </section>
      )}

      {!!system.typeScale?.length && (
        <section className="reference-block">
          <h3 id={!system.typography?.length ? "reference-typography" : undefined}>
            {zh ? "字号阶梯" : "Type scale"}
          </h3>
          <div className="reference-type-scale">
            {system.typeScale.map((step, i) => (
              <div key={i}>
                <span className="reference-type-role">{step.role}</span>
                <span
                  className="reference-type-preview sample-type"
                  style={{
                    fontSize: Math.min(Math.max(Number(step.size) || 14, 12), 64),
                  }}
                >
                  Aa
                </span>
                <div className="reference-type-metrics">
                  <span>{step.size}px</span>
                  {step.lineHeight != null && <span>LH {step.lineHeight}</span>}
                  {step.letterSpacing != null && <span>LS {step.letterSpacing}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(system.spacing || system.elevation?.length || system.elevationPhilosophy) && (
        <section className="reference-block" id="reference-spacing">
          {system.spacing && (
            <div className="reference-spacing-grid">
              <div className="reference-panel">
                <h3>{zh ? "间距与形状" : "Spacing and shape"}</h3>
                <dl>
                  {Object.entries(system.spacing)
                    .filter(([k]) => k !== "radius")
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>
                          {(
                            {
                              baseUnit: zh ? "基础单位" : "Base unit",
                              density: zh ? "密度" : "Density",
                              pageMaxWidth: zh ? "页面宽度" : "Page width",
                              sectionGap: zh ? "区块间距" : "Section gap",
                              cardPadding: zh ? "内边距" : "Card padding",
                              elementGap: zh ? "元素间距" : "Element gap",
                            } as Record<string, string>
                          )[k] || k}
                        </dt>
                        <dd>
                          <code>
                            {String(v)}
                            {k === "baseUnit" ? "px" : ""}
                          </code>
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
              {system.spacing.radius && (
                <div className="reference-panel">
                  <h4>{zh ? "圆角" : "Corner radius"}</h4>
                  <dl>
                    {Object.entries(system.spacing.radius).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>
                          <code>{v}</code>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          )}

          {(!!system.elevation?.length || system.elevationPhilosophy) && (
            <div className="reference-panel reference-elevation-card">
              <h3>{zh ? "层次与阴影" : "Elevation"}</h3>
              {system.elevationPhilosophy && <p>{system.elevationPhilosophy}</p>}
              {!!system.elevation?.length && (
                <dl>
                  {system.elevation.map((entry, i) => (
                    <div key={i}>
                      <dt>{entry.element}</dt>
                      <dd>{entry.style}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </section>
      )}

      <DesignComponentSpecimens
        system={system}
        lang={lang}
        headingId="reference-components"
        referenceName={referenceName}
        sourceHref={sourceHref}
      />

      {(system.layout || system.imagery) && (
        <section className="reference-block reference-prose-grid">
          {system.layout && (
            <div className="reference-panel">
              <h3 id="reference-layout">{zh ? "页面布局" : "Layout"}</h3>
              <p>{system.layout}</p>
            </div>
          )}
          {system.imagery && (
            <div className="reference-panel">
              <h3 id={!system.layout ? "reference-layout" : undefined}>
                {zh ? "图像与图标" : "Imagery"}
              </h3>
              <p>{system.imagery}</p>
            </div>
          )}
        </section>
      )}

      {system.dos?.length || system.donts?.length ? (
        <section className="reference-block">
          <h3 id={!system.layout && !system.imagery ? "reference-layout" : undefined}>
            {zh ? "使用规则" : "Guidelines"}
          </h3>
          <div className="reference-guideline-grid">
            {[
              [zh ? "建议" : "Do", system.dos],
              [zh ? "避免" : "Avoid", system.donts],
            ]
              .filter(([, list]) => (list as string[] | undefined)?.length)
              .map(([label, list]) => (
                <div className="reference-panel reference-guideline-group" key={String(label)}>
                  <h4>{label as string}</h4>
                  <ul>
                    {(list as string[] | undefined)?.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </section>
      ) : null}

      {system.customSections?.map((section, i) => (
        <section className="reference-block" key={i}>
          <h3>{section.title}</h3>
          <div className="reference-source-text">{section.content}</div>
        </section>
      ))}

      {!!system.similar && (
        <section className="reference-block">
          <h3>{zh ? "相关参考" : "Related references"}</h3>
          {similarItems ? (
            <div className="reference-similar-grid">
              {similarItems.map((entry, index) => (
                <div className="reference-panel" key={index}>
                  <strong>{entry.business || entry.name || `#${index + 1}`}</strong>
                  {(entry.why || entry.description) && (
                    <p>{entry.why || entry.description}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <pre className="reference-source-text">
              {typeof system.similar === "string"
                ? system.similar
                : JSON.stringify(system.similar, null, 2)}
            </pre>
          )}
        </section>
      )}

      <details className="reference-structured-disclosure">
        <summary className="document-disclosure">
          <span>{zh ? "完整结构化资料" : "Complete structured source"}</span>
        </summary>
        <pre className="reference-source-text reference-json-dump">
          {JSON.stringify(system, null, 2)}
        </pre>
      </details>
    </div>
  );
}
