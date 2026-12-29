import { systemCover } from '../../packages/ui/resource-editorial-covers';
import { archiveCover } from "../../components/archive-catalog";
import {
  designMdCatalogEnabled,
  resourceSections,
  resourceTools,
} from "../../packages/ui/resource-navigation";
import { randomizeArchive } from "../../components/archive-order";
import references from "./resource-feed-data.json";
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const systems = ["quartz", "lime", "sodium", "glaze"];
const components = [
  ["shift-card", "Shift Card", "/resource-covers/7f63bd2927450f0b.png"],
  ["texture-button", "Texture Button", "/resource-covers/102f88f5822f7803.png"],
  ["minimal-card", "Minimal Card", "/resource-covers/78cb243df3db313a.png"],
  ["texture-card", "Texture Card", "/resource-covers/da165b1e8698b46e.png"],
  ["cosmic-button", "Cosmic Button", "/resource-covers/901dbb8c9c1d357e.png"],
  ["timer", "Timer", "/resource-covers/612ada5a3dd8a025.png"],
  ["cutout-card", "Cutout Card", "/resource-covers/32aa812e54f4856d.png"],
  ["dynamic-island", "Dynamic Island", "/resource-covers/4dd4487d73e326ff.png"],
  ["choice-poll", "Choice Poll", "/resource-covers/ac04c1558b9c8b40.png"],
  ["feature-voting", "Feature Voting", "/resource-covers/5aa760f79d0b261c.png"],
  ["popover-form", "Popover Form", "/resource-covers/613b925724f0ade9.png"],
  ["base-select", "Select", "/resource-covers/8f6abd2e0047de68.png"],
  ["direction-aware-tabs", "Direction Aware Tabs", "/resource-covers/72f7382cfa915dc3.png"],
  ["feature-carousel", "Feature Carousel", "/resource-covers/e9af8c6b47672296.png"],
  ["popover", "Popover", "/resource-covers/c71b03877362430c.png"],
  ["floating-panel", "Floating Panel", "/resource-covers/0879f99f42c429a3.png"],
  ["color-picker", "Color Picker", "/resource-covers/587a2b77985a4dc9.png"],
  ["tabs-illustration-vercel", "Tabs Illustration Vercel", "/resource-covers/5d967b855b5895a4.png"],
  ["copy-button", "Copy Button", "/resource-covers/38f137ac42679932.png"],
  ["halo-button", "Halo Button", "/resource-covers/424611315810fd53.png"],
  ["halo-card", "Halo Card", "/resource-covers/4da3fb1ef74af0e3.png"],
  ["halo-tabs", "Halo Tabs", "/resource-covers/4c0da9abedfafff4.png"],
  ["halo-input", "Halo Input", "/resource-covers/f95875edf93dfa9d.png"],
  ["halo-select", "Halo Select", "/resource-covers/d131dcb4acb73306.png"],
];
const referenceCard = (item, lang) => {
  const cover = archiveCover(item);
  // Hover previews belong to the hydrated ArchiveCard; static markup stays image-only.
  return `<a class="feed-item feed-reference" href="${lang === "en" ? "/en" : ""}/components/?provider=design-md&design=${escape(item.slug)}"><div class="feed-art">${cover ? `<img src="${escape(cover)}" alt="" loading="lazy" width="640" height="400">` : `<span>${escape(item.name)}</span>`}</div><div class="feed-caption"><h3>${escape(item.name)}</h3><span>${escape(new URL(item.site_url).hostname)}</span></div></a>`;
};
const componentCard = ([id, title, cover], lang) =>
  `<a class="feed-item" href="${lang === "en" ? "/en" : ""}/components/?provider=cult-ui&component=${id}"><div class="feed-art"><img src="${cover}" alt="" loading="lazy" width="600" height="375"></div><div class="feed-caption"><h3>${escape(title)}</h3><span>Cult UI</span></div></a>`;
export function resourceFeed(lang) {
  const zh = lang === "zh";

  return `<section class="content-section resource-feed" id="design-resources" data-feed-lang="${lang}">
    <div class="feed-navigation hh-resource-navigation"><div class="feed-tabs hh-resource-group" role="tablist" aria-label="${zh ? "设计资源" : "Design resources"}">${[
      ...resourceSections,
      ...resourceTools,
    ]
      .map(
        ({ id, zh: chinese, en: english }, i) =>
          `<button type="button" role="tab" id="feed-tab-${id}" aria-controls="feed-panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-feed-tab="${id}">${zh ? chinese : english}</button>`,
      )
      .join("")}</div></div>
    <div data-feed-tools>${resourceTools.map((tool) => `<section class="resource-tool-panel" role="tabpanel" id="feed-panel-${tool.id}" aria-labelledby="feed-tab-${tool.id}" hidden></section>`).join("")}</div>
    <div data-feed-controls></div>
    ${designMdCatalogEnabled ? `<div class="feed-collection" role="tabpanel" id="feed-panel-design-md" aria-labelledby="feed-tab-design-md"><div class="feed-grid">${randomizeArchive(
      references,
    )
      .map((item) => referenceCard(item, lang))
      .join("")}</div></div>` : ""}
    <div class="feed-collection" role="tabpanel" id="feed-panel-systems" aria-labelledby="feed-tab-systems"${designMdCatalogEnabled ? " hidden" : ""}><div class="feed-grid">${systems.map((id) => `<a class="feed-item" href="${lang === "en" ? "/en" : ""}/components/?provider=systems&system=${id}"><div class="feed-art feed-system"><img src="${systemCover(id)}" alt="" loading="lazy" width="1500" height="938"></div><div class="feed-caption"><h3>${id.charAt(0).toUpperCase() + id.slice(1)}</h3></div></a>`).join("")}</div></div>
    <div class="feed-collection" role="tabpanel" id="feed-panel-cult-ui" aria-labelledby="feed-tab-cult-ui" hidden><div class="feed-grid">${components.map(item => componentCard(item, lang)).join("")}</div></div>
  </section>`;
}
