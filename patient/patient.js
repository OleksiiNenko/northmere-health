"use strict";

const calculator = document.querySelector("#calculator");
const service = document.querySelector("#estimate-service");
const count = document.querySelector("#estimate-count");
const total = document.querySelector("#estimate-total");
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function updateEstimate() {
  total.value = currency.format(Number(service.value) * Number(count.value));
}

service.addEventListener("change", updateEstimate);
count.addEventListener("change", updateEstimate);
updateEstimate();
calculator.hidden = false;
