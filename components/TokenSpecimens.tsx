import React, { useMemo, useRef, useState } from "react";
import {
  extractTokens,
  resolveToken,
  type SpecimenToken,
} from "./specimen-model";
import { Button, Input } from "../packages/ui";
import { ResourceLoadMore } from "./ResourceLoadMore";
import "./token-specimens.css";

const pageSize = 36;
type TokenGroup = "all" | "color" | "type" | "space" | "motion";

const supports = (prop: string, val: string) =>
  typeof CSS !== "undefined" && typeof CSS.supports === "function"
    ? CSS.supports(prop, val)
    : false;

function classifyToken(nameRaw: string, resolved: string): { group: Exclude<TokenGroup, "all"> | "other"; rank: number } {
  const name = nameRaw.toLowerCase();
  const low = resolved.trim().toLowerCase();
  if (!low || ["unset", "inherit", "initial", "none"].includes(low)) {
    return { group: "other", rank: 4 };
  }
  const metadata =
    /(?:unit|family|axis-value|text-transform)$/.test(name) &&
    /^\d/.test(resolved);
  if (
    !metadata &&
    supports("color", resolved) &&
    low !== "currentcolor"
  ) {
    return { group: "color", rank: 0 };
  }
  if (
    /opacity|alpha/.test(name) &&
    Number.isFinite(Number(resolved)) &&
    Number(resolved) >= 0 &&
    Number(resolved) <= 1
  ) {
    return { group: "color", rank: 0 };
  }
  if (
    (/(duration|dur-|motion.*time)/.test(name) && supports("animation-duration", resolved)) ||
    (/(ease|easing)/.test(name) && supports("animation-timing-function", resolved)) ||
    (/shadow|elevation/.test(name) && supports("box-shadow", resolved))
  ) {
    return { group: "motion", rank: 3 };
  }
  if (
    (!metadata && /radius|corner/.test(name) && supports("border-radius", resolved)) ||
    (!metadata && /space|gap|padding|margin|size|width|height/.test(name) && !/font|type/.test(name) && supports("width", resolved)) ||
    (/border|stroke/.test(name) && supports("border-width", resolved))
  ) {
    return { group: "space", rank: 2 };
  }
  if (/font|type|tracking|line-height|weight/.test(name) && !metadata) {
    if (
      /family|font-sans|font-mono|font-plain|font-brand/.test(name) ||
      (/size/.test(name) && supports("font-size", resolved)) ||
      (/weight/.test(name) && supports("font-weight", resolved)) ||
      (/tracking|letter/.test(name) && supports("letter-spacing", resolved)) ||
      (/line-height/.test(name) && supports("line-height", resolved)) ||
      supports("font", resolved)
    ) {
      return { group: "type", rank: 1 };
    }
  }
  return { group: "other", rank: 4 };
}

export function TokenSpecimens({
  content,
  tokens,
  context,
  zh = false,
  bare = false,
}: {
  context?: string;
  content?: string;
  tokens?: SpecimenToken[];
  zh?: boolean;
  bare?: boolean;
}) {
  const all = useMemo(() => {
    if (tokens) return tokens;
    const own = extractTokens(content || "");
    if (own.length || !context) return own;
    const inherited = extractTokens(context);
    const names = new Set(
      [...(content || "").matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]),
    );
    return names.size
      ? inherited.filter((t) => names.has(t.name))
      : /@import/.test(content || "")
        ? inherited
        : [];
  }, [content, tokens, context]);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<TokenGroup>("all");
  const [shown, setShown] = useState(pageSize);
  const [playing, setPlaying] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const values = useMemo(
    () =>
      Object.fromEntries(
        [...extractTokens(context || ""), ...all].map((t) => [t.name, t.value]),
      ),
    [all, context],
  );
  const enriched = useMemo(() => {
    const items = all.map((t, index) => {
      const resolved = resolveToken(t.value, values);
      const meta = classifyToken(t.name, resolved);
      return { token: t, resolved, group: meta.group, rank: meta.rank, index };
    });
    if (bare) return items;
    return [...items].sort((a, b) => a.rank - b.rank || a.index - b.index);
  }, [all, values, bare]);

  const counts = useMemo(() => {
    const map: Record<TokenGroup, number> = { all: enriched.length, color: 0, type: 0, space: 0, motion: 0 };
    for (const item of enriched) {
      if (item.group !== "other") map[item.group]++;
    }
    return map;
  }, [enriched]);

  const categoryDefs: readonly [TokenGroup, string, string][] = [
    ["all", "全部", "All"],
    ["color", "颜色", "Colors"],
    ["type", "字体排版", "Typography"],
    ["space", "尺寸与圆角", "Space & radius"],
    ["motion", "阴影与动效", "Elevation & motion"],
  ];
  const hasMultipleGroups =
    !bare &&
    enriched.length > 12 &&
    (["color", "type", "space", "motion"] as const).filter((g) => counts[g] > 0).length > 1;

  const term = query.trim().toLowerCase();
  const filtered = enriched.filter(
    (item) =>
      (group === "all" || item.group === group) &&
      (item.token.name + " " + item.token.value + " " + item.resolved)
        .toLowerCase()
        .includes(term),
  );
  const visible = bare ? filtered : filtered.slice(0, shown);
  if (!all.length) return null;
  return (
    <section
      className="token-specimens"
      aria-label={zh ? "设计规范实物示例" : "Design token specimens"}
    >
      {!bare && (
        <div className="token-specimens-controls">
          <div className="token-specimens-toolbar">
            <label>
              {zh ? "查找设计变量" : "Find a token"}
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShown(pageSize);
                }}
                placeholder={zh ? "搜索变量名或色值" : "Search token name or value"}
                type="search"
              />
            </label>
            {filtered.length > 0 && (
              <span role="status">
                {visible.length} / {filtered.length}
              </span>
            )}
          </div>
          {hasMultipleGroups && (
            <div
              className="token-specimens-groups"
              role="group"
              aria-label={zh ? "变量类型" : "Token categories"}
            >
              {categoryDefs
                .filter(([id]) => id === "all" || counts[id] > 0)
                .map(([id, cn, en]) => (
                  <Button
                    key={id}
                    variant={group === id ? "secondary" : "ghost"}
                    aria-pressed={group === id}
                    onClick={() => {
                      setGroup(id);
                      setShown(pageSize);
                    }}
                  >
                    {zh ? cn : en} ({counts[id]})
                  </Button>
                ))}
            </div>
          )}
        </div>
      )}
      <div className="token-specimens-grid" ref={list}>
        {visible.map(({ token: t, resolved: value }) => {
          const name = t.name.toLowerCase();
          const low = value.trim().toLowerCase();
          const isUnset = !low || ["unset", "inherit", "initial", "none"].includes(low);
          const metadata =
            /(?:unit|family|axis-value|text-transform)$/.test(name) &&
            /^\d/.test(value);
          let view: React.ReactNode = null;
          if (
            !isUnset &&
            !metadata &&
            supports("color", value) &&
            low !== "currentcolor"
          )
            view = (
              <div
                className="token-sample-color"
                style={{ background: value }}
              />
            );
          else if (
            !isUnset &&
            /(duration|dur-|motion.*time)/.test(name) &&
            supports("animation-duration", value)
          )
            view = (
              <button
                type="button"
                className="token-sample-motion"
                onClick={() =>
                  setPlaying((v) => (v === t.name ? null : t.name))
                }
                aria-label={zh ? "播放动效" : "Play motion"}
              >
                <span
                  style={{
                    transform:
                      playing === t.name ? "translateX(80px)" : "translateX(0)",
                    transitionDuration: value,
                  }}
                />
                {zh ? "播放" : "Play"}
              </button>
            );
          else if (
            !isUnset &&
            /(ease|easing)/.test(name) &&
            supports("animation-timing-function", value)
          )
            view = (
              <button
                type="button"
                className="token-sample-motion"
                onClick={() =>
                  setPlaying((v) => (v === t.name ? null : t.name))
                }
                aria-label={zh ? "播放动效" : "Play motion"}
              >
                <span
                  style={{
                    transform:
                      playing === t.name ? "translateX(80px)" : "translateX(0)",
                    transitionTimingFunction: value,
                  }}
                />
                {zh ? "播放" : "Play"}
              </button>
            );
          else if (
            !isUnset &&
            /opacity|alpha/.test(name) &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0 &&
            Number(value) <= 1
          )
            view = (
              <div
                className="token-sample-color"
                style={{ background: "currentColor", opacity: Number(value) }}
              />
            );
          else if (
            !isUnset &&
            /shadow|elevation/.test(name) &&
            supports("box-shadow", value)
          )
            view = (
              <div className="token-sample-box" style={{ boxShadow: value }} />
            );
          else if (
            !isUnset &&
            !metadata &&
            /radius|corner/.test(name) &&
            supports("border-radius", value)
          )
            view = (
              <div
                className="token-sample-box"
                style={{ borderRadius: value }}
              />
            );
          else if (!isUnset && /type-|typography/.test(name) && supports("font", value))
            view = (
              <div className="token-sample-type" style={{ font: value }}>
                Aa 字 0123
              </div>
            );
          else if (!isUnset && !metadata && /font|type|tracking|line-height|weight/.test(name)) {
            const style: React.CSSProperties = {};
            if (/family|font-sans|font-mono|font-plain|font-brand/.test(name))
              style.fontFamily = value;
            else if (/size/.test(name) && supports("font-size", value))
              style.fontSize = value;
            else if (/weight/.test(name) && supports("font-weight", value))
              style.fontWeight = value;
            else if (
              /tracking|letter/.test(name) &&
              supports("letter-spacing", value)
            )
              style.letterSpacing = value;
            else if (
              /line-height/.test(name) &&
              supports("line-height", value)
            )
              style.lineHeight = value;
            if (Object.keys(style).length > 0) {
              view = (
                <div className="token-sample-type" style={style}>
                  Aa 字 0123
                </div>
              );
            }
          } else if (
            !isUnset &&
            !metadata &&
            /space|gap|padding|margin|size|width|height/.test(name) &&
            supports("width", value)
          )
            view = (
              <div className="token-sample-measure">
                <span style={{ width: value, maxWidth: "100%" }} />
              </div>
            );
          else if (
            !isUnset &&
            /border|stroke/.test(name) &&
            supports("border-width", value)
          )
            view = (
              <div
                className="token-sample-line"
                style={{ borderTopWidth: value }}
              />
            );
          return (
            <article key={t.name} tabIndex={bare ? undefined : -1}>
              {view}
              <div className="token-sample-caption">
                <code>{t.name}</code>
                <span>{t.value}</span>
                {value && value !== t.value && <small>{value}</small>}
              </div>
            </article>
          );
        })}
      </div>
      {!bare && (
        <ResourceLoadMore
          list={list}
          shown={shown}
          total={filtered.length}
          lang={zh ? "zh" : "en"}
          onLoad={() => setShown((count) => count + pageSize)}
        />
      )}
      {!filtered.length && (
        <p role="status">{zh ? "没有匹配的设计变量" : "No matching tokens"}</p>
      )}
    </section>
  );
}
