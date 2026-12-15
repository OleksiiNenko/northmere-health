"use strict";

const search = document.querySelector("#site-search");
const field = search.querySelector("input[type=search]");
const status = document.querySelector("#search-status");
function normalize(text) {
  return text.toLowerCase().normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

const results = Array.from(document.querySelectorAll("#search-results li"), (item) => ({
  item,
  text: normalize(`${item.textContent} ${item.dataset.keywords || ""}`)
}));

function filterResults() {
  const terms = normalize(field.value).split(" ").filter(Boolean);
  let count = 0;
  for (const { item, text } of results) {
    item.hidden = !terms.every((term) => text.includes(term));
    if (!item.hidden) count += 1;
  }
  const label = count === 1 ? (search.dataset.result || search.dataset.results) : search.dataset.results;
  status.textContent = terms.length ? (count ? `${count} ${label}` : search.dataset.empty) : "";
}

search.addEventListener("submit", (event) => {
  event.preventDefault();
  filterResults();
});
field.addEventListener("input", filterResults);
search.hidden = false;
filterResults();
