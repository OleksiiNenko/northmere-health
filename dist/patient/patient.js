"use strict";

const calculator = document.querySelector("#calculator");
const service = document.querySelector("#estimate-service");
const count = document.querySelector("#estimate-count");
const total = document.querySelector("#estimate-total");
const currency = new Intl.NumberFormat(document.documentElement.lang, {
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

const payment = document.querySelector("#preview-payment");
const paymentResult = document.querySelector("#payment-result");
payment.addEventListener("click", () => {
  if (payment.getAttribute("aria-disabled") === "true") return;
  paymentResult.textContent = paymentResult.dataset.message;
  payment.setAttribute("aria-disabled", "true");
});

document.querySelectorAll("[data-sample]").forEach((button) => {
  const field = document.getElementById(button.dataset.sample);
  const result = document.getElementById(button.getAttribute("aria-controls"));
  field.addEventListener("change", () => { result.textContent = ""; });
  button.addEventListener("click", () => {
    const label = field.selectedOptions[0].textContent;
    result.textContent = result.dataset.message.replace("{item}", label);
  });
});

document.querySelectorAll("[data-preview]").forEach((panel) => { panel.hidden = false; });
