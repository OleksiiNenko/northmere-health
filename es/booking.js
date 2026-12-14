"use strict";

const form = document.querySelector("#formulario-cita");
const visit = document.querySelector("#tipo-visita");
const place = document.querySelector("#lugar-cita");
const time = document.querySelector("#hora-cita");
const result = document.querySelector("#resultado-cita");
const submit = form.querySelector("button");
const visitPlaces = {
  primaria: ["harbor", "westmere"],
  cardiologia: ["oakridge"],
  pediatria: ["westmere"],
  ortopedia: ["harbor"],
  urgente: ["oakridge"],
  virtual: ["video"]
};

function updateTime() {
  result.textContent = "";
  time.value = "";
  time.disabled = !place.value;
  submit.disabled = true;
}

visit.addEventListener("change", () => {
  const locations = visitPlaces[visit.value] ?? [];
  const emptyLabel = locations.length ? "Elige un lugar" : "Elige el tipo de visita";
  const options = locations.map((id) => {
    const name = id === "video" ? "En línea" : document.querySelector("#" + id + " h3").textContent;
    return new Option(name, id);
  });
  place.replaceChildren(new Option(emptyLabel, ""), ...options);
  place.disabled = !locations.length;
  if (locations.length === 1) place.value = locations[0];
  updateTime();
});

place.addEventListener("change", updateTime);
time.addEventListener("change", () => {
  result.textContent = "";
  submit.disabled = !time.value;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!visitPlaces[visit.value]?.includes(place.value) || !time.value) return;
  const description = [
    visit.selectedOptions[0].textContent,
    place.selectedOptions[0].textContent,
    time.value
  ].join(", ");
  result.textContent = "Detalles de la cita: " + description + ". No se ha reservado ninguna cita.";
});

document.querySelector("#cita-sin-js").hidden = true;
form.hidden = false;
