"use strict";

const legacyRegionSlugs = new Map([
  ["abu-dhabi", "ternwalk"],
  ["canada", "alderquay"],
  ["florida", "oakridge"],
  ["london", "copperfern"],
  ["nevada", "harbor-district"],
  ["ohio", "westmere"]
]);

function canonicalRegionSlug(slug) {
  return legacyRegionSlugs.get(slug) ?? slug;
}

const regionRedirect = document.querySelector("[data-region-redirect]");
if (regionRedirect) {
  const destination = new URL(regionRedirect.href);
  destination.search = location.search;
  destination.hash = location.hash;
  location.replace(destination);
}
