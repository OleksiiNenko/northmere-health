"use strict";

(() => {
  const regionNames = new Map([
    ["ternwalk", ["Ternwalk", "Ternwalk"]],
    ["alderquay", ["Alderquay", "Alderquay"]],
    ["oakridge", ["Oakridge", "Oakridge"]],
    ["copperfern", ["Copperfern", "Copperfern"]],
    ["harbor-district", ["Harbor District", "Harbor District"]],
    ["westmere", ["Westmere", "Westmere"]]
  ]);
  const region = canonicalRegionSlug(new URLSearchParams(location.search).get("region"));
  const labels = regionNames.get(region);
  if (!labels) return;

  const regionalPage = "../regions/" + region + ".html";
  for (const link of document.querySelectorAll("[data-region-target]")) {
    link.href = regionalPage + link.dataset.regionTarget;
    if (link.dataset.regionLabel) link.textContent = link.dataset.regionLabel;
  }

  const returnLink = document.querySelector("[data-region-return]");
  const isSpanish = document.documentElement.lang === "es";
  returnLink.querySelector("span").textContent = labels[isSpanish ? 1 : 0];
  returnLink.hidden = false;

  const localeLink = document.querySelector("[data-region-locale]");
  const counterpart = new URL(localeLink.href);
  counterpart.searchParams.set("region", region);
  function syncLocaleLink() {
    counterpart.hash = location.hash;
    localeLink.href = counterpart.href;
  }
  syncLocaleLink();
  window.addEventListener("hashchange", syncLocaleLink);
})();
