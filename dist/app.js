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

const clinics = Array.from(document.querySelectorAll("#location-cards article"), (entry) => ({
  id: entry.dataset.clinic,
  name: entry.querySelector("h3").textContent,
  region: entry.querySelector(".clinic-region").textContent,
  address: entry.querySelector(".clinic-address").textContent,
  hours: entry.querySelector(".clinic-hours").textContent,
  access: entry.querySelector(".clinic-access").textContent,
  phone: entry.querySelector(".clinic-phone").textContent,
  phoneLink: entry.querySelector(".clinic-phone").getAttribute("href")
}));
const services = [
  { name: "Primary Care", icon: "cross", text: "Routine visits, preventive care and ongoing support." },
  { name: "Heart Care", icon: "heart", text: "Consultations and follow-up for heart health." },
  { name: "Pediatrics", icon: "person", text: "Checkups and ongoing care for children and teens." },
  { name: "Orthopedics", icon: "activity", text: "Appointments for joint and movement concerns." },
  { name: "Urgent Care", icon: "calendar", text: "Same-day visits for non-emergency concerns." },
  { name: "Virtual Visits", icon: "screen", text: "Video appointments for eligible follow-ups." }
];
const doctors = Array.from(document.querySelectorAll("#doctor-cards article"), (entry) => ({
  name: entry.querySelector("h3").textContent,
  specialty: entry.querySelector(".specialty").textContent,
  clinic: entry.dataset.clinic,
  bio: entry.dataset.bio,
  image: Number(entry.dataset.image)
}));
const care = [
  ["Primary Care", "cross", "Routine checkups and ongoing care.", "Find primary care", "primary"],
  ["Urgent Care", "calendar", "Same-day care for non-emergency concerns.", "Explore urgent care", "urgent"],
  ["Emergency Care", "activity", "Immediate help for a life-threatening emergency.", "About emergency care", "emergency"],
  ["Virtual Visits", "screen", "Meet with a care team member online.", "Explore virtual visits", "virtual"]
];
const articles = [
  ["Annual checkups", "What to bring and what to discuss.", "Bring your current medication list, questions and any records your care team has requested. Note any changes since your last visit that you would like to discuss."],
  ["Blood pressure visits", "Prepare questions about your readings.", "If you already keep a record of your readings, bring it to the visit. Ask the care team what your readings mean for you and when they want to see you again."],
  ["Child wellness visits", "Get ready for a pediatric checkup.", "Bring any records the pediatric team has requested and write down questions about school, sleep or development."],
  ["Joint pain appointments", "Describe how movement affects your day.", "Before the visit, note when the discomfort started and which activities are harder. Bring any prior reports your care team has asked you to share."],
  ["Medication lists", "Make a list to share with your care team.", "Write down the medicines and supplements you take, including the dose and how often you take them. Bring the list when you see a new care team."],
  ["Video visits", "Get your space and device ready.", "Choose a private spot, check your camera and microphone, and keep your questions where you can find them during the visit."]
];
const information = {
  opinion: ["Virtual Second Opinion", "A virtual second opinion offers a separate review by another specialist. Ask your care team about eligibility, costs, and how to share records securely."],
  virtual: ["Virtual Visits", "Meet by video for eligible follow-ups.", '<button class="btn primary" data-book data-service="Virtual Visits">See visit times</button>'],
  records: ["Medical Records", "Contact your clinic’s records team for help requesting a copy of your medical record and verifying your identity. This website does not accept records requests."],
  accessibility: ["Accessibility Statement", "The website includes keyboard navigation, labeled form fields, a skip link and a reduced-motion option for the homepage."],
  privacy: ["Privacy", "This website does not collect personal or medical information, process payments, or submit appointments."],
  emergency: ["Emergency Care", "In a life-threatening emergency, call your local emergency number. This website cannot assess symptoms or arrange emergency care."]
};

const button = (label, attribute) => '<button class="text-btn" ' + attribute + '>' + label + '</button>';
const card = (name, symbol, content, action, id = "") =>
  '<article class="card"' + (id ? ' id="' + id + '"' : "") + '>' +
  (symbol ? '<span class="icon" aria-hidden="true">' + icon(symbol) + '</span>' : "") +
  '<h3>' + name + '</h3>' + content + action + '</article>';
const options = (values) => values.map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join("");
const serviceOptions = services.map(({ name }) => [name, name]);
const locationOptions = clinics.map(({ id, name }) => [id, name]);

$("#care-cards").innerHTML = care.map(([name, symbol, detail, label, action]) => {
  const filter = action === "primary" ? "Primary Care" : "Urgent Care";
  const target = ["primary", "urgent"].includes(action) ? 'data-filter="' + filter + '"' : 'data-info="' + action + '"';
  return card(name, symbol, "<p>" + detail + "</p>", button(label, target));
}).join("");

$("#service-cards").innerHTML = services.map(({ name, icon: symbol, text }) =>
  card(name, symbol, "<p>" + text + "</p>", button(name === "Virtual Visits" ? "Explore virtual visits" : "About " + name,
    name === "Virtual Visits" ? 'data-info="virtual"' : 'data-service-detail="' + name + '"'))
).join("");

$("#location-cards").innerHTML = clinics.map(({ id, name, region, hours, phone, phoneLink }) =>
  card(name, "pin", '<p>' + region + '<br>' + hours + '</p><p><a href="' + phoneLink + '">' + phone + '</a></p>',
    button("Clinic details and directions", 'data-location-detail="' + id + '"'), "location-" + id)
).join("");

$("#specialty").insertAdjacentHTML("beforeend", options(serviceOptions.filter(([name]) => doctors.some((doctor) => doctor.specialty === name))));
$("#doctor-location").insertAdjacentHTML("beforeend", options(locationOptions));

function renderDoctors() {
  const query = $("#doctor-query").value.trim().toLowerCase();
  const specialty = $("#specialty").value;
  const location = $("#doctor-location").value;
  const matches = doctors.filter((doctor) =>
    doctor.name.toLowerCase().includes(query) &&
    (!specialty || doctor.specialty === specialty) &&
    (!location || doctor.clinic === location)
  );
  $("#result-count").textContent = matches.length
    ? matches.length + (matches.length === 1 ? " doctor" : " doctors")
    : "No doctors found. Try another name or clear a filter.";
  $("#doctor-cards").innerHTML = matches.map(({ name, specialty: field, clinic, image }) =>
    '<article class="card doctor"><img loading="lazy" src="assets/doctor-' + image + '.webp" alt="" width="440" height="440"><div class="doctor-content"><h3>' + name + '</h3><p>' + field + "<br>" +
    clinics.find(({ id }) => id === clinic).name + '</p>' +
    button("View profile", 'data-doctor="' + image + '" aria-label="View profile for ' + name + '"') + '</div></article>'
  ).join("");
}
$("#filters").addEventListener("input", renderDoctors);
$("#filters").addEventListener("submit", (event) => event.preventDefault());
renderDoctors();

const letters = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
$("#alphabet").innerHTML = letters.map((letter) =>
  '<button type="button" data-letter="' + letter + '" aria-pressed="false">' + letter + '</button>'
).join("");

function renderLibrary(letter) {
  document.querySelectorAll("[data-letter]").forEach((control) =>
    control.setAttribute("aria-pressed", String(control.dataset.letter === letter))
  );
  const results = articles.flatMap(([name, description], index) => letter === "All" || name.startsWith(letter)
    ? [card(name, null, "<p>" + description + "</p>", button("Read guide", 'data-article="' + index + '" aria-label="Read guide: ' + name + '"'))]
    : []);
  $("#library-cards").innerHTML = results.length ? results.join("") : "<p>No guides for this letter.</p>";
}
renderLibrary("All");

const dialog = $("#dialog");
const title = $("#dialog-title");
const body = $("#dialog-body");
let dialogTrigger;

function showDialog(heading, content) {
  title.textContent = heading;
  title.tabIndex = -1;
  body.innerHTML = content;
  if (!dialog.open) {
    dialogTrigger = document.activeElement;
    dialog.showModal();
  }
  title.focus();
}
dialog.addEventListener("close", () => { dialogTrigger?.focus(); });

function book(service, location, doctor) {
  const scope = doctor ? '<p>Visit with ' + doctor + '.</p>' : "";
  const availableServices = location
    ? serviceOptions.filter(([name]) => doctors.some((entry) => entry.clinic === location && entry.specialty === name))
    : serviceOptions;
  const visitOptions = options([["", "Choose a visit type"], ...availableServices]);
  const clinicOptions = options(location
    ? locationOptions.filter(([id]) => id === location)
    : [["", "Choose a location"]]);
  showDialog("Appointments", scope +
    '<form class="booking" id="booking"><label>Visit type<select name="specialty" required>' + visitOptions +
    '</select></label><label>Location<select name="location" required>' + clinicOptions +
    '</select></label><label>Visit time<select name="time" required></select></label><button class="btn primary" type="submit">Confirm visit</button></form>');
  const form = $("#booking");
  const specialty = form.elements.specialty;
  const clinicField = form.elements.location;
  const time = form.elements.time;
  const confirm = form.querySelector("[type=submit]");
  specialty.value = service || "";
  specialty.disabled = Boolean(doctor);
  clinicField.disabled = Boolean(location);
  function updateClinics() {
    if (location) {
      updateTimes();
      return;
    }
    const virtual = specialty.value === "Virtual Visits";
    const available = specialty.value
      ? clinics.filter(({ id }) => doctors.some((entry) => entry.clinic === id && entry.specialty === specialty.value))
      : clinics;
    const previous = clinicField.value;
    clinicField.innerHTML = virtual
      ? options([["video", "Online video visit"]])
      : options([["", "Choose a location"], ...available.map(({ id, name }) => [id, name])]);
    if (!virtual && available.some(({ id }) => id === previous)) clinicField.value = previous;
    updateTimes();
  }
  function updateTimes() {
    const visitTimes = clinicField.value && specialty.value
      ? [["Weekday · 9:00 AM", "Weekday · 9:00 AM"], ["Weekday · 11:30 AM", "Weekday · 11:30 AM"], ["Weekday · 2:15 PM", "Weekday · 2:15 PM"]]
      : [];
    time.innerHTML = options([["", "Choose a time"], ...visitTimes]);
    time.disabled = visitTimes.length === 0;
    confirm.disabled = true;
  }
  specialty.addEventListener("change", updateClinics);
  clinicField.addEventListener("change", updateTimes);
  time.addEventListener("change", () => { confirm.disabled = !time.value; });
  updateClinics();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!time.value) return;
    const selectedClinic = clinics.find(({ id }) => id === clinicField.value);
    showDialog("Visit details", "<p><strong>" + specialty.value + "</strong><br>" +
      (doctor ? doctor + "<br>" : "") + (selectedClinic?.name || "Online video visit") + "<br>" + time.value +
      '</p><p>No appointment has been scheduled.</p><form method="dialog"><button class="btn primary">Done</button></form>');
  });
}

const menu = $("#menu-toggle");
const navigation = $("#navigation");
const megaMenu = $(".mega-menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("open", open);
  if (!open) megaMenu.open = false;
}
menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("click", (event) => {
  if (megaMenu.open && !megaMenu.contains(event.target)) megaMenu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || dialog.open) return;
  if (megaMenu.open) {
    megaMenu.open = false;
    megaMenu.querySelector("summary").focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});

const regionLinks = document.querySelectorAll("[data-region]");
regionLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const clinic = clinics.find(({ id }) => id === link.dataset.region);
    regionLinks.forEach((entry) => entry.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "true");
    for (const selector of ["#header-phone", "#care-phone"]) {
      const phone = $(selector);
      phone.href = clinic.phoneLink;
      phone.textContent = clinic.phone;
    }
    $("#care-contact-label").textContent = "Care for " + link.textContent + " through " + clinic.name + ".";
    $("#doctor-location").value = clinic.id;
    renderDoctors();
  });
});

document.addEventListener("click", (event) => {
  const control = event.target.closest("button");
  if (!control) return;
  const data = control.dataset;
  if ("book" in data) {
    book(data.service, data.clinic, data.doctorName);
  } else if (data.info) {
    const [heading, copy, action = ""] = information[data.info];
    showDialog(heading, "<p>" + copy + "</p>" + action);
  } else if (data.filter) {
    $("#doctor-query").value = "";
    $("#specialty").value = data.filter;
    $("#doctor-location").value = "";
    renderDoctors();
    window.location.hash = "doctors";
    $("#doctor-query").focus({ preventScroll: true });
  } else if (data.doctor) {
    const doctor = doctors.find(({ image }) => image === Number(data.doctor));
    const clinic = clinics.find(({ id }) => id === doctor.clinic);
    showDialog(doctor.name, "<p><strong>" + doctor.specialty + "</strong><br>" + clinic.name +
      "</p><p>" + doctor.bio + "</p>" +
      '<button class="btn primary" data-book data-service="' + doctor.specialty +
      '" data-clinic="' + clinic.id + '" data-doctor-name="' + doctor.name + '">Book a Visit</button>');
  } else if (data.serviceDetail) {
    const service = services.find(({ name }) => name === data.serviceDetail);
    const locations = clinics.filter(({ id }) => doctors.some((doctor) => doctor.clinic === id && doctor.specialty === service.name));
    const page = service.name.toLowerCase().replaceAll(" ", "-") + ".html";
    showDialog(service.name, "<p>" + service.text + "</p><h3>Available at</h3><ul>" +
      locations.map(({ name }) => "<li>" + name + "</li>").join("") +
      '</ul><p><a href="resources/' + page + '">Read about ' + service.name +
      '</a></p><button class="btn primary" data-book data-service="' + service.name + '">See visit times</button>');
  } else if (data.locationDetail) {
    const clinic = clinics.find(({ id }) => id === data.locationDetail);
    const specialties = [...new Set(doctors.filter(({ clinic: id }) => id === clinic.id).map(({ specialty }) => specialty))];
    showDialog(clinic.name, "<h3>Directions and access</h3><p>" + clinic.address + "<br>" + clinic.region + "</p><p>" +
      clinic.access + "</p><h3>Hours</h3><p>" + clinic.hours + "</p><h3>Services</h3><ul>" +
      specialties.map((name) => "<li>" + name + "</li>").join("") +
      '</ul><button class="btn primary" data-book data-clinic="' + clinic.id + '">Book at this clinic</button>');
  } else if (data.letter) {
    renderLibrary(data.letter);
  } else if (data.article !== undefined) {
    const [heading, , copy] = articles[Number(data.article)];
    showDialog(heading, "<p>" + copy + "</p>");
  }
});

const video = $("#hero-video");
const motion = $("#motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  motion.setAttribute("aria-label", video.paused ? "Play background video" : "Pause background video");
  motion.firstElementChild.textContent = video.paused ? "▶" : "❚❚";
}
async function playHero() {
  if (!video.getAttribute("src")) video.src = "assets/clinic.mp4";
  try { await video.play(); } catch { syncMotion(); }
}
motion.hidden = false;
motion.addEventListener("click", () => {
  if (video.paused) playHero();
  else video.pause();
});
video.addEventListener("play", syncMotion);
video.addEventListener("pause", syncMotion);
video.addEventListener("error", () => { motion.hidden = true; });
reducedMotion.addEventListener("change", (event) => { if (event.matches) video.pause(); });
if (!reducedMotion.matches) playHero();
document.documentElement.classList.add("is-enhanced");
if (window.location.hash === "#appointments") {
  $("#appointments").focus({ preventScroll: true });
  book();
}
