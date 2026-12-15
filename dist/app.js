"use strict";

const $ = (selector) => document.querySelector(selector);
const icons = {
  person: '<circle cx="12" cy="7" r="3.4"/><path d="M4 21v-2.3a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6V21"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2m-8 3h2"/>',
  heart: '<path d="M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-4 4 1 8 8 15 7-7 12-11 8-15Z"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6m-3-4v4m-3-11h6m-3-3v6"/>',
  activity: '<path d="M2 12h5l3-7 4 14 3-7h5"/>'
};
const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
document.querySelectorAll("[data-icon]").forEach((node) => { node.innerHTML = icon(node.dataset.icon); });


const isSpanish = document.documentElement.lang === "es";
const t = (english, spanish) => isSpanish ? spanish : english;
const params = new URLSearchParams(location.search);
const regionKey = params.get("region");
const regionLink = [...document.querySelectorAll("[data-booking-region]")].find(
  (link) => link.dataset.bookingRegion === regionKey
);
const activeRegion = regionLink?.textContent.trim();
const clinicCards = [...document.querySelectorAll("#location-cards article")];
const clinics = new Map(clinicCards.map((entry) => [entry.dataset.clinic, {
  id: entry.dataset.clinic,
  name: entry.querySelector("h3").textContent,
  region: entry.querySelector(".clinic-region").textContent,
  address: entry.querySelector(".clinic-address").textContent,
  hours: entry.querySelector(".clinic-hours").textContent,
  access: entry.querySelector(".clinic-access").textContent,
  phone: entry.querySelector(".clinic-phone").textContent,
  phoneLink: entry.querySelector(".clinic-phone").getAttribute("href")
}]));
const scopedClinics = (regionalClinics.get(regionKey) ?? [...clinics.keys()]).map((id) => clinics.get(id));
const clinicInScope = (id) => scopedClinics.some((clinic) => clinic.id === id);
const doctors = [...document.querySelectorAll("#doctor-cards article")].map((entry) => ({
  name: entry.querySelector("h3").textContent,
  specialty: entry.dataset.specialty,
  clinic: entry.dataset.clinic,
  bio: entry.dataset.bio,
  rating: entry.querySelector(".profile-rating").textContent,
  image: Number(entry.dataset.image)
}));
const scopedDoctors = doctors.filter((doctor) => clinicInScope(doctor.clinic));
const services = new Map([
  ["primary-care", [appointmentServiceNames.get("primary-care"), "cross", t("Routine visits, preventive care and ongoing support.", "Consultas de rutina, atención preventiva y seguimiento.")]],
  ["heart-care", [appointmentServiceNames.get("heart-care"), "heart", t("Consultations and follow-up for heart health.", "Consultas y seguimiento para la salud del corazón.")]],
  ["pediatrics", [appointmentServiceNames.get("pediatrics"), "person", t("Checkups and ongoing care for children and teens.", "Controles y seguimiento para niños y adolescentes.")]],
  ["orthopedics", [appointmentServiceNames.get("orthopedics"), "activity", t("Appointments for joint and movement concerns.", "Consultas por problemas articulares y de movilidad.")]],
  ["urgent-care", [appointmentServiceNames.get("urgent-care"), "calendar", t("Same-day visits for non-emergency concerns.", "Consultas el mismo día para problemas que no son emergencias.")]],
  ["virtual-visits", [appointmentServiceNames.get("virtual-visits"), "screen", t("Video appointments for eligible follow-ups.", "Consultas por videollamada para seguimientos elegibles.")]]
]);
const serviceName = (id) => services.get(id)[0];
const offersService = offersAppointmentService;
const scopeOffers = (service) => scopedClinics.some((clinic) => offersService(clinic, service));
const options = (values) => values.map(([value, label]) => new Option(label, value).outerHTML).join("");
const button = (label, attribute) => '<button type="button" class="text-btn" ' + attribute + '>' + label + '</button>';
const card = (name, symbol, content, action) =>
  '<article class="card">' + (symbol ? '<span class="icon" aria-hidden="true">' + icon(symbol) + '</span>' : "") +
  '<h3>' + name + '</h3><p>' + content + '</p>' + action + '</article>';

$("#service-cards").innerHTML = [...services].filter(([id]) => id === "virtual-visits" || scopeOffers(id))
  .map(([id, [name, symbol, description]]) => card(name, symbol, description, button(
    id === "virtual-visits" ? t("Explore virtual visits", "Explorar visitas virtuales") : t("About " + name, "Sobre " + name),
    'data-service-detail="' + id + '"'
  ))).join("");

function careRoute(id, label) {
  return scopeOffers(id) ? button(label, 'data-filter="' + id + '"')
    : '<a class="text-btn" href="index.html#doctors">' + t("Browse the full provider directory", "Ver el directorio médico completo") + '</a>';
}
$("#care-cards").innerHTML = [
  card(serviceName("primary-care"), "cross", t("Routine checkups and ongoing care.", "Controles de rutina y seguimiento."),
    careRoute("primary-care", t("Find primary care", "Buscar atención primaria"))),
  card(serviceName("urgent-care"), "calendar", t("Same-day care for non-emergency concerns.", "Atención el mismo día para problemas que no son emergencias."),
    careRoute("urgent-care", t("Explore urgent care", "Consultar atención urgente"))),
  card(t("Emergency Care", "Emergencias"), "activity",
    t("Immediate help for a life-threatening emergency.", "Ayuda inmediata ante una emergencia que pone en riesgo la vida."),
    button(t("About emergency care", "Información sobre emergencias"), 'data-info="emergency"')),
  card(serviceName("virtual-visits"), "screen", t("Meet with a care team member online.", "Habla en línea con un integrante del equipo de atención."),
    button(t("Explore virtual visits", "Explorar visitas virtuales"), 'data-service-detail="virtual-visits"'))
].join("");

clinicCards.forEach((entry) => {
  const id = entry.dataset.clinic;
  if (!clinicInScope(id)) {
    entry.hidden = true;
    return;
  }
  entry.insertAdjacentHTML("afterbegin", '<span class="icon" aria-hidden="true">' + icon("pin") + '</span>');
  entry.insertAdjacentHTML("beforeend", button(t("Clinic details and directions", "Detalles y cómo llegar"), 'data-location-detail="' + id + '"'));
});

const query = $("#doctor-query");
const specialtyFilter = $("#specialty");
const clinicFilter = $("#doctor-location");
specialtyFilter.insertAdjacentHTML("beforeend", options(
  [...services.keys()].filter(scopeOffers).map((id) => [id, serviceName(id)])
));
clinicFilter.insertAdjacentHTML("beforeend", options(scopedClinics.map(({ id, name }) => [id, name])));
const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "");
const portrait = (image) => new URL("doctor-" + image + ".webp", $("#hero-video").poster).href;

function renderDoctors() {
  const search = normalize(query.value.trim());
  const matches = scopedDoctors.filter((doctor) =>
    normalize(doctor.name).includes(search) &&
    (!specialtyFilter.value || doctor.specialty === specialtyFilter.value) &&
    (!clinicFilter.value || doctor.clinic === clinicFilter.value)
  );
  const count = matches.length;
  $("#result-count").textContent = count
    ? t(count + (count === 1 ? " doctor" : " doctors"), count + (count === 1 ? " profesional" : " profesionales"))
    : t("No doctors found. Try another name or clear a filter.", "No se encontraron médicos. Prueba otro nombre o borra un filtro.");
  $("#doctor-cards").innerHTML = matches.map(({ name, specialty, clinic, image, rating }) =>
    '<article class="card doctor"><img loading="lazy" src="' + portrait(image) + '" alt="" width="440" height="440">' +
    '<div class="doctor-content"><h3>' + name + '</h3><p>' + serviceName(specialty) + '<br><a href="#location-' + clinic + '">' +
    clinics.get(clinic).name + '</a></p><p class="profile-rating">' + rating + '</p>' +
    button(t("View profile", "Ver perfil"), 'data-doctor="' + image + '" aria-label="' +
      t("View profile for " + name, "Ver el perfil de " + name) + '"') + '</div></article>'
  ).join("");
}

$("#filters").addEventListener("input", renderDoctors);
$("#filters").addEventListener("submit", (event) => event.preventDefault());
renderDoctors();

const guides = [
  [t("Annual checkups", "Controles anuales"), t("What to bring and what to discuss.", "Qué llevar y qué consultar."),
    t("Bring your current medication list, questions and any records your care team has requested. Note changes you want to discuss.", "Lleva tu lista actual de medicamentos, tus preguntas y los documentos que te pidió el equipo de atención. Anota los cambios que quieras comentar.")],
  [t("Blood pressure visits", "Consultas de presión arterial"), t("Prepare questions about your readings.", "Prepara preguntas sobre tus mediciones."),
    t("If you already keep a record of your readings, bring it to the visit. Ask what the readings mean for you and when to follow up.", "Si ya registras tus mediciones, llévalas a la consulta. Pregunta qué significan para ti y cuándo debes volver.")],
  [t("Child wellness visits", "Controles pediátricos"), t("Get ready for a pediatric checkup.", "Prepara el control pediátrico."),
    t("Bring any requested records and write down questions about school, sleep or development.", "Lleva los documentos que te pidieron y anota preguntas sobre la escuela, el sueño o el desarrollo.")],
  [t("Joint pain appointments", "Consultas por dolor articular"), t("Describe how movement affects your day.", "Describe cómo afecta el movimiento a tu día."),
    t("Before the visit, note when the discomfort started and which activities are harder.", "Antes de la cita, anota cuándo comenzó la molestia y qué actividades te resultan más difíciles.")],
  [t("Medication lists", "Listas de medicamentos"), t("Make a list to share with your care team.", "Prepara una lista para tu equipo de atención."),
    t("Write down the medicines and supplements you take, including the dose and how often you take them.", "Anota los medicamentos y suplementos que tomas, con su dosis y frecuencia.")],
  [t("Video visits", "Visitas por videollamada"), t("Get your space and device ready.", "Prepara tu espacio y tu dispositivo."),
    t("Choose a private spot, check your camera and microphone, and keep your questions where you can find them.", "Elige un lugar privado, comprueba tu cámara y micrófono y ten tus preguntas a mano.")]
];
const letters = ["all", ...new Set(guides.map(([name]) => name[0]).sort())];
$("#alphabet").innerHTML = letters.map((letter) =>
  '<button type="button" data-letter="' + letter + '" aria-pressed="false">' + (letter === "all" ? t("All", "Todas") : letter) + '</button>'
).join("");

function renderLibrary(letter) {
  document.querySelectorAll("[data-letter]").forEach((control) =>
    control.setAttribute("aria-pressed", String(control.dataset.letter === letter))
  );
  $("#library-cards").innerHTML = guides.flatMap(([name, description], index) => letter === "all" || name.startsWith(letter)
    ? [card(name, null, description, button(t("Read guide", "Leer la guía"), 'data-article="' + index + '" aria-label="' +
      t("Read guide: " + name, "Leer la guía: " + name) + '"'))]
    : []).join("");
}
renderLibrary("all");

const { dialog, showDialog, book } = createAppointmentDialog({ scopedClinics, activeRegion });

const menu = $("#menu-toggle");
const navigation = $("#navigation");
const megaMenu = $(".mega-menu");
const regionToggle = $("#region-toggle");
const regionPicker = $(".region-picker");
const utilityLinks = $(".utility-links");
const mobilePatientLinks = $(".mobile-patient-links");
const headerPhone = $("#header-phone");
const headerDonate = $("#header-donate");
const compactHeader = matchMedia("(max-width: 760px)");

function toggleRegions(open) {
  regionToggle.setAttribute("aria-expanded", String(open));
}

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("open", open);
  if (open) toggleRegions(false);
  else megaMenu.open = false;
}

function arrangePatientLinks() {
  if (compactHeader.matches) {
    mobilePatientLinks.append(headerPhone, headerDonate);
  } else {
    utilityLinks.prepend(headerPhone);
    utilityLinks.insertBefore(headerDonate, utilityLinks.querySelector(".home-language"));
    toggleRegions(false);
  }
}
compactHeader.addEventListener("change", arrangePatientLinks);
arrangePatientLinks();

regionToggle.addEventListener("click", () => {
  const open = regionToggle.getAttribute("aria-expanded") === "false";
  if (open) toggleMenu(false);
  toggleRegions(open);
});
regionPicker.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !regionPicker.contains(event.relatedTarget)) toggleRegions(false);
});
$("#region-navigation").addEventListener("click", (event) => {
  if (!compactHeader.matches || !event.target.closest("a")) return;
  regionToggle.focus({ preventScroll: true });
  toggleRegions(false);
});
menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  const target = link.getAttribute("href").startsWith("#") ? document.getElementById(link.hash.slice(1)) : null;
  toggleMenu(false);
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});
document.addEventListener("click", (event) => {
  if (megaMenu.open && !megaMenu.contains(event.target)) megaMenu.open = false;
  if (menu.getAttribute("aria-expanded") === "true" && !event.target.closest(".main-nav")) toggleMenu(false);
  if (!regionPicker.contains(event.target)) toggleRegions(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || dialog.open) return;
  if (regionToggle.getAttribute("aria-expanded") === "true") {
    toggleRegions(false);
    regionToggle.focus();
  } else if (megaMenu.open) {
    megaMenu.open = false;
    megaMenu.querySelector("summary").focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});

const clinicLinks = [...document.querySelectorAll("[data-region]")];
function updateCareContact(clinic, name) {
  for (const selector of ["#header-phone", "#care-phone"]) {
    const phone = $(selector);
    phone.href = clinic.phoneLink;
    phone.textContent = clinic.phone;
  }
  $("#care-contact-label").textContent = t(
    "Care for " + name + " through " + clinic.name + ".",
    "Atención para " + name + " en " + clinic.name + "."
  );
}
if (activeRegion) {
  updateCareContact(scopedClinics[0], activeRegion);
  regionLink.setAttribute("aria-current", "true");
  regionToggle.querySelector("span").textContent = activeRegion;
  regionToggle.setAttribute("aria-label", t(activeRegion + ", choose a region", activeRegion + ", elige una región"));
  for (const section of [$("#regional-directory"), $("#regional-locations")]) {
    section.hidden = false;
    section.querySelector("strong").textContent = activeRegion;
  }
  $("#regional-hub").href = regionLink.href;
}
clinicLinks.forEach((link) => {
  const clinic = clinics.get(link.dataset.region);
  link.hidden = !clinicInScope(clinic.id);
  link.addEventListener("click", () => {
    clinicLinks.forEach((entry) => entry.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "true");
    updateCareContact(clinic, link.textContent);
    clinicFilter.value = clinic.id;
    renderDoctors();
  });
});

const info = {
  privacy: [
    t("Privacy", "Privacidad"),
    t("The demo does not collect personal or medical information, process payments, submit appointments, or use analytics scripts.",
      "La demostración no recopila información personal o médica, no procesa pagos, no reserva citas y no utiliza scripts de analítica.")
  ],
  emergency: [
    t("Emergency Care", "Emergencias"),
    t("In a life-threatening emergency, call your local emergency number. This website cannot assess symptoms or arrange emergency care.",
      "En una emergencia que pone en riesgo la vida, llama al número local de emergencias. Este sitio no puede evaluar síntomas ni coordinar atención de emergencia.")
  ]
};

document.addEventListener("click", (event) => {
  const control = event.target.closest("button");
  if (!control) return;
  const data = control.dataset;
  if ("book" in data) {
    book(data.service, data.clinic, data.doctorName);
  } else if (data.info) {
    const [heading, copy] = info[data.info];
    showDialog(heading, "<p>" + copy + "</p>");
  } else if (data.filter) {
    query.value = "";
    specialtyFilter.value = data.filter;
    clinicFilter.value = "";
    renderDoctors();
    location.hash = "doctors";
    query.focus({ preventScroll: true });
  } else if (data.doctor) {
    const doctor = scopedDoctors.find(({ image }) => image === Number(data.doctor));
    const clinic = clinics.get(doctor.clinic);
    showDialog(doctor.name,
      '<img class="profile-photo" src="' + portrait(doctor.image) + '" alt="" width="440" height="440">' +
      "<p><strong>" + serviceName(doctor.specialty) + "</strong><br>" + clinic.name +
      "</p><p>" + doctor.bio + '</p><p class="profile-rating">' + doctor.rating + '</p>' +
      '<button class="btn primary" data-book data-service="' + doctor.specialty +
      '" data-clinic="' + clinic.id + '" data-doctor-name="' + doctor.name + '">' + t("Book a Visit", "Pedir una cita") + '</button>');
  } else if (data.serviceDetail) {
    const id = data.serviceDetail;
    const [name, , description] = services.get(id);
    const available = scopedClinics.filter((clinic) => offersService(clinic, id));
    const locations = available.length ? "<h3>" + t("Available at", "Disponible en") + "</h3><ul>" +
      available.map(({ name: clinicName }) => "<li>" + clinicName + "</li>").join("") + "</ul>" : "";
    showDialog(name, "<p>" + description + "</p>" + locations +
      '<p><a href="resources/' + id + '.html">' + t("Read about this service", "Más información sobre este servicio") +
      '</a></p><button class="btn primary" data-book data-service="' + id + '">' + t("See visit times", "Consultar horarios") + '</button>');
  } else if (data.locationDetail) {
    const clinic = clinics.get(data.locationDetail);
    const specialties = [...services.keys()].filter((id) => offersService(clinic, id));
    showDialog(clinic.name, "<h3>" + t("Directions and access", "Cómo llegar y acceder") + "</h3><p>" +
      clinic.address + "<br>" + clinic.region + "</p><p>" + clinic.access + "</p><h3>" + t("Hours", "Horario") +
      "</h3><p>" + clinic.hours + '</p><p><a href="' + clinic.phoneLink + '">' + clinic.phone + '</a></p><h3>' +
      t("Services", "Servicios") + "</h3><ul>" + specialties.map((id) => "<li>" + serviceName(id) + "</li>").join("") +
      '</ul><button class="btn primary" data-book data-clinic="' + clinic.id + '">' + t("Book at this clinic", "Pedir cita en esta clínica") + '</button>');
  } else if (data.letter) {
    renderLibrary(data.letter);
  } else if (data.article !== undefined) {
    const [heading, , copy] = guides[Number(data.article)];
    showDialog(heading, "<p>" + copy + "</p>");
  }
});

const video = $("#hero-video");
const motion = $("#motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  const label = video.paused ? t("Play background video", "Reproducir el video de fondo")
    : t("Pause background video", "Pausar el video de fondo");
  motion.setAttribute("aria-label", label);
  motion.firstElementChild.textContent = video.paused ? "▶" : "❚❚";
}
function useStaticHero() {
  video.hidden = true;
  motion.hidden = true;
}
async function playHero() {
  if (!video.getAttribute("src")) video.src = video.dataset.video;
  try {
    await video.play();
  } catch (error) {
    if (error.name === "NotSupportedError") useStaticHero();
    else syncMotion();
  }
}
motion.hidden = false;
motion.addEventListener("click", () => {
  if (video.paused) playHero();
  else video.pause();
});
video.addEventListener("play", syncMotion);
video.addEventListener("pause", syncMotion);
video.addEventListener("error", useStaticHero);
reducedMotion.addEventListener("change", (event) => { if (event.matches) video.pause(); });
if (!reducedMotion.matches) playHero();

const legacySpanishAnchors = new Map([
  ["#contenido", "#main"], ["#inicio", "#top"], ["#equipo", "#doctors"], ["#clinicas", "#locations"],
  ["#atencion", "#care"], ["#citas", "#appointments"], ["#pacientes", "#patients"], ["#acceso", "#patients"],
  ["#harbor", "#location-harbor"], ["#oakridge", "#location-ridge"], ["#westmere", "#location-west"]
]);
const languageLinks = [...document.querySelectorAll(".home-language")];
function syncPageContext() {
  const anchor = isSpanish ? legacySpanishAnchors.get(location.hash) ?? location.hash : location.hash;
  const clinicId = anchor.startsWith("#location-") ? anchor.slice("#location-".length) : "";
  const visibleAnchor = clinicId && !clinicInScope(clinicId) ? "#locations" : anchor;
  if (location.hash !== visibleAnchor) {
    history.replaceState(null, "", visibleAnchor);
    document.getElementById(visibleAnchor.slice(1))?.scrollIntoView();
  }
  languageLinks.forEach((link) => {
    const url = new URL(link.href);
    if (activeRegion) url.searchParams.set("region", regionKey);
    const service = params.get("service");
    if (services.has(service)) url.searchParams.set("service", service);
    url.hash = visibleAnchor;
    link.href = url.href;
  });
  if (visibleAnchor === "#appointments" && !dialog.open) {
    $("#appointments").focus({ preventScroll: true });
    book(params.get("service"));
  }
}

document.documentElement.classList.add("is-enhanced");
syncPageContext();
window.addEventListener("hashchange", syncPageContext);
