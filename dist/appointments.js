"use strict";

const isSpanishBooking = document.documentElement.lang === "es";
const appointmentText = (english, spanish) => isSpanishBooking ? spanish : english;

const regionalClinics = new Map([
  ["ternwalk", ["ridge"]],
  ["alderquay", ["harbor", "west"]],
  ["oakridge", ["ridge"]],
  ["copperfern", ["ridge", "harbor", "west"]],
  ["harbor-district", ["harbor"]],
  ["westmere", ["west", "harbor", "ridge"]]
]);
const appointmentServiceNames = new Map([
  ["primary-care", appointmentText("Primary Care", "Atención primaria")],
  ["heart-care", appointmentText("Heart Care", "Cardiología")],
  ["pediatrics", appointmentText("Pediatrics", "Pediatría")],
  ["orthopedics", appointmentText("Orthopedics", "Ortopedia")],
  ["urgent-care", appointmentText("Urgent Care", "Atención urgente")],
  ["virtual-visits", appointmentText("Virtual Visits", "Visitas virtuales")],
]);

const appointmentClinics = new Map([
  ["harbor", { id: "harbor", name: appointmentText("Harbor Clinic", "Clínica Harbor"), services: ["primary-care", "orthopedics"] }],
  ["ridge", { id: "ridge", name: appointmentText("Oakridge Health Center", "Centro de Salud Oakridge"), services: ["heart-care", "urgent-care"] }],
  ["west", { id: "west", name: appointmentText("Westmere Clinic", "Clínica Westmere"), services: ["primary-care", "pediatrics"] }]
]);
const offersAppointmentService = (clinic, service) => appointmentClinics.get(clinic.id).services.includes(service);

function createAppointmentDialog({ scopedClinics, activeRegion }) {
  const t = appointmentText;
  const serviceName = (id) => appointmentServiceNames.get(id);
  const options = (values) => values.map(([value, label]) => new Option(label, value).outerHTML).join("");

  const dialog = document.createElement("dialog");
  dialog.id = "dialog";
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.innerHTML = '<div class="dialog-inner"><form method="dialog" class="close-form">' +
    '<button class="close" aria-label="' + t("Close dialog", "Cerrar diálogo") + '">×</button></form>' +
    '<h2 id="dialog-title" tabindex="-1"></h2><div id="dialog-body"></div></div>';
  document.body.append(dialog);
  const title = dialog.querySelector("#dialog-title");
  const body = dialog.querySelector("#dialog-body");
  let dialogTrigger;

  function showDialog(heading, content) {
    title.textContent = heading;
    body.innerHTML = content;
    if (!dialog.open) {
      dialogTrigger = document.activeElement;
      dialog.showModal();
    }
    title.focus();
  }
  dialog.addEventListener("close", () => { dialogTrigger?.focus({ preventScroll: true }); });

  const virtualVisit = t("Online video visit", "Videollamada");
  const visitTimes = isSpanishBooking ? ["Día laborable · 09:00", "Día laborable · 11:30", "Día laborable · 14:15"]
    : ["Weekday · 9:00 AM", "Weekday · 11:30 AM", "Weekday · 2:15 PM"];

  function book(service, clinicId, doctor) {
    const selectedClinic = scopedClinics.find(({ id }) => id === clinicId);
    if (clinicId && !selectedClinic) return;

    const scope = doctor ? t("Visit with " + doctor + ".", "Cita con " + doctor + ".")
      : activeRegion ? t("Visit options for " + activeRegion + ".", "Opciones de cita para " + activeRegion + ".") : "";
    const eligibleClinics = selectedClinic ? [selectedClinic] : scopedClinics;
    const allowedServices = [...appointmentServiceNames.keys()].filter((id) =>
      (id === "virtual-visits" && !clinicId) || eligibleClinics.some((clinic) => offersAppointmentService(clinic, id))
    );
    const visitOptions = options([["", t("Choose a visit type", "Elige un tipo de visita")], ...allowedServices.map((id) => [id, serviceName(id)])]);
    showDialog(t("Appointments", "Citas"), (scope ? "<p>" + scope + "</p>" : "") +
      "<p>" + t("Demo only. Choose a sample time to preview a visit.", "Solo demostración. Elige un horario de ejemplo para simular una cita.") + "</p>" +
      '<form class="booking" id="booking"><label>' + t("Visit type", "Tipo de visita") + '<select name="specialty" required>' +
      visitOptions + '</select></label><label>' + t("Location", "Lugar") + '<select name="location" required></select></label><label>' +
      t("Visit time", "Horario de la cita") + '<select name="time" required></select></label><button class="btn primary" type="submit">' +
      t("Confirm demo visit", "Confirmar cita de demostración") + '</button></form>');

    const form = dialog.querySelector("#booking");
    const specialty = form.elements.specialty;
    const clinicField = form.elements.location;
    const time = form.elements.time;
    const confirm = form.querySelector("[type=submit]");
    specialty.value = allowedServices.includes(service) ? service : "";
    specialty.disabled = Boolean(doctor);
    clinicField.disabled = Boolean(clinicId);

    function updateTimes() {
      const available = Boolean(clinicField.value && specialty.value);
      time.innerHTML = options([["", t("Choose a time", "Elige un horario")],
        ...(available ? visitTimes.map((value) => [value, value]) : [])]);
      time.disabled = !available;
      confirm.disabled = true;
    }

    function updateClinics() {
      const previous = clinicField.value;
      const available = eligibleClinics.filter((clinic) => !specialty.value || offersAppointmentService(clinic, specialty.value));
      if (specialty.value === "virtual-visits") {
        clinicField.innerHTML = options([["video", virtualVisit]]);
      } else {
        clinicField.innerHTML = options([["", t("Choose a location", "Elige un lugar")], ...available.map(({ id, name }) => [id, name])]);
        if (available.some(({ id }) => id === previous)) clinicField.value = previous;
        else if ((clinicId || activeRegion || specialty.value) && available.length === 1) clinicField.value = available[0].id;
      }
      updateTimes();
    }

    specialty.addEventListener("change", updateClinics);
    clinicField.addEventListener("change", updateTimes);
    time.addEventListener("change", () => { confirm.disabled = !time.value; });
    updateClinics();
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!time.value || !specialty.value || !clinicField.value) return;
      const place = eligibleClinics.find(({ id }) => id === clinicField.value)?.name ?? virtualVisit;
      showDialog(t("Visit details", "Detalles de la cita"), "<p><strong>" + serviceName(specialty.value) + "</strong><br>" +
        (doctor ? doctor + "<br>" : "") + place + "<br>" + time.value + '</p><p>' +
        t("No appointment has been scheduled.", "No se ha reservado ninguna cita.") +
        '</p><form method="dialog"><button class="btn primary">' + t("Done", "Cerrar") + '</button></form>');
    });
  }

  return { dialog, showDialog, book };
}

const regionalAppointmentButtons = [...document.querySelectorAll("[data-region-book]")];
if (regionalAppointmentButtons.length) {
  const { appointmentRegion, appointmentLabel } = document.body.dataset;
  const clinicIds = regionalClinics.get(appointmentRegion);
  const { book, dialog } = createAppointmentDialog({
    scopedClinics: clinicIds.map((id) => appointmentClinics.get(id)),
    activeRegion: appointmentLabel
  });
  regionalAppointmentButtons.forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => {
      button.focus({ preventScroll: true });
      book(button.dataset.service, button.dataset.clinic, button.dataset.doctorName);
    });
  });

  const localeLinks = [...document.querySelectorAll("a[hreflang]")];
  const appointmentParams = new URLSearchParams(location.search);

  function syncRegionalNavigation() {
    localeLinks.forEach((link) => {
      const url = new URL(link.href);
      url.hash = location.hash;
      const service = appointmentParams.get("service");
      if (appointmentServiceNames.has(service)) url.searchParams.set("service", service);
      link.href = url.href;
    });
    if (location.hash !== "#appointments" || dialog.open) return;
    document.getElementById("appointments").focus({ preventScroll: true });
    book(appointmentParams.get("service"));
  }
  syncRegionalNavigation();
  window.addEventListener("hashchange", syncRegionalNavigation);
}
