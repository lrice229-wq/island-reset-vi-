import { translations } from "./translations.js";
import { render, summary } from "./render.js";
import {
  estimateMessage,
  quoteMessage,
  messageLink,
  invalid,
  localDate,
} from "./booking.js";
import { business, extras } from "./config.js";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const root = $("#site");
let lang = document.documentElement.lang,
  t = translations[lang];
let booking, calc, menu, header, sections, observer;
let preferred = false;
function field(key) {
  return booking.elements.namedItem(key);
}
function selection() {
  const data = Object.fromEntries(new FormData(calc));
  for (const id of ["bath", "laundry"]) {
    data[id] = Math.max(0, Math.min(999, Math.floor(Number(data[id]) || 0)));
  }
  return data;
}
function update() {
  $("#summary").innerHTML = summary(selection(), t);
}
function transfer() {
  const s = selection();
  field("bedrooms").value = s.bed;
  field("extraBath").value = s.bath;
  field("loads").value = s.laundry;
  const ids = [s.clean, ...extras.filter((id) => s[id])];
  if (s.laundry) ids.push("laundry");
  for (const box of field("services")) {
    // Leave inquiries for services outside the estimator intact.
    if (["standard", "deep", "laundry", ...extras].includes(box.value))
      box.checked = ids.includes(box.value);
  }
  if ($('[role="alert"]').textContent) validate();
}
function send(channel, text) {
  const url = messageLink(
    channel,
    text,
    navigator.userAgent,
    navigator.maxTouchPoints,
    t.subject,
  );
  if (channel === "wa") window.open(url, "_blank", "noopener,noreferrer");
  else location.href = url;
}

function validate() {
  field("date").min = localDate();
  let first = null;
  for (const el of booking.elements) {
    if (!el.name || el.name === "services") continue;
    const bad =
      invalid(el) ||
      (el.name === "email" &&
        field("method").value === "email" &&
        !el.value.trim());
    const message =
      { phone: t.phoneError, email: t.emailError, date: t.dateError }[
        el.name
      ] || t.invalid;
    $("#error-" + el.name).textContent = bad ? message : "";
    el.setAttribute("aria-invalid", String(bad));
    if (bad && !first) first = el;
  }
  const boxes = [...field("services")];
  const missing = !boxes.some((box) => box.checked);
  $("#error-services").textContent = missing ? t.serviceError : "";
  if (missing && !first) first = boxes[0];
  $('[role="alert"]').textContent = first ? t.error : "";
  return first;
}
function submit(event) {
  event.preventDefault();
  const first = validate();
  if (first) {
    first.focus();
    return;
  }
  const data = new FormData(booking);
  const fields = {
    ...Object.fromEntries(data),
    services: data.getAll("services"),
  };
  $("#handoff").focus();
  send(event.submitter?.value || "wa", quoteMessage(fields, t));
}

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  header.classList.toggle("open", open);
}
function toggleServices(expanded) {
  const btn = $("#show-all");
  btn.setAttribute("aria-expanded", String(expanded));
  btn.firstChild.textContent = (expanded ? t.less : t.all) + " ";
  $("#cards").classList.toggle("expanded", expanded);
}
function scrollState() {
  header.classList.toggle("scrolled", scrollY > 28);
  let current = "home";
  for (const [section] of sections) {
    if (section.getBoundingClientRect().top <= innerHeight * 0.35)
      current = section.id;
  }
  for (const [section, link] of sections) {
    if (section.id === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function metadata() {
  const title = t.title + " | " + business.name;
  document.title = title;
  if (business.domain) {
    const url = $('link[hreflang="' + lang + '"]').href;
    $("link[rel=canonical]").href = url;
    $('meta[property="og:url"]').content = url;
  }
  document.documentElement.lang = lang;
  $('meta[name="description"]').content = t.description;
  for (const [key, value] of Object.entries({
    title,
    description: t.description,
    locale: lang === "es" ? "es_US" : "en_VI",
    "image:alt": t.alt.villa,
  })) {
    $('meta[property="og:' + key + '"]').content = value;
  }
  const schema = $("#business");
  schema.textContent = JSON.stringify({
    ...JSON.parse(schema.textContent),
    description: t.description,
  });
}
function changeLanguage(next, initial = false) {
  if (next === lang) return;
  // Snapshot values separately from markup, so user input never becomes HTML.
  const controls = "form input,form select,form textarea";
  const snapshot = initial
    ? []
    : all(controls).map((el) => [el.value, el.checked]);
  const expanded = $("#cards").classList.contains("expanded");
  const hadErrors = !!$('[role="alert"]').textContent;
  const open = all("details").map((d) => d.open);
  const current = all("main>section, #highlights")
    .filter((el) => el.getBoundingClientRect().top <= 110)
    .pop();
  const offset = current?.getBoundingClientRect().top;
  lang = next;
  t = translations[next];
  metadata();
  root.innerHTML = render(lang);
  bind();
  if (initial) return;
  all(controls).forEach((el, i) => {
    [el.value, el.checked] = snapshot[i];
  });
  if (!preferred) field("language").value = lang;
  all("details").forEach((el, i) => (el.open = open[i]));
  toggleServices(expanded);
  update();
  if (hadErrors) validate();
  if (current)
    window.scrollBy({
      top: $("#" + current.id).getBoundingClientRect().top - offset,
      behavior: "instant",
    });
  $('[data-lang="' + lang + '"]').focus({ preventScroll: true });
  scrollState();
}
function bind() {
  header = $("header");
  menu = $(".menu");
  sections = all("nav a").map((link) => [$(link.hash), link]);
  calc = $("#calculator");
  booking = $("#booking");
  field("language").value = lang;
  field("date").min = localDate();
  field("language").onchange = () => (preferred = true);
  booking.onsubmit = submit;
  for (const button of booking.querySelectorAll("button"))
    button.disabled = false;
  booking.onchange = ({ target }) => {
    if (target.name === "loads" && Number(target.value) > 0) {
      for (const box of field("services"))
        if (box.value === "laundry") box.checked = true;
    }
    if (
      target.name === "services" &&
      target.value === "laundry" &&
      !target.checked
    )
      field("loads").value = "";
    if (
      target.name === "services" &&
      target.checked &&
      ["deep", "standard"].includes(target.value)
    ) {
      for (const box of field("services"))
        if (box !== target && ["deep", "standard"].includes(box.value))
          box.checked = false;
    }
  };
  booking.oninput = () => {
    if ($('[role="alert"]').textContent) validate();
  };
  calc.onsubmit = (e) => e.preventDefault();
  calc.oninput = () => {
    update();
    transfer();
  };
  calc.onchange = (e) => {
    if (e.target.type === "number") e.target.value = selection()[e.target.name];
    update();
  };
  calc.onreset = () =>
    setTimeout(() => {
      update();
      transfer();
    }, 0);
  menu.onclick = () => {
    const open = !header.classList.contains("open");
    toggleMenu(open);
    if (open) $("nav a").focus();
  };
  $("#show-all").onclick = () =>
    toggleServices(!$("#cards").classList.contains("expanded"));
  $("#request").onclick = transfer;
  for (const el of all("[data-share]"))
    el.onclick = () => send(el.dataset.share, estimateMessage(selection(), t));
  for (const el of all("[data-service]"))
    el.onclick = () => {
      const key = el.dataset.service;
      for (const box of field("services")) {
        if (box.value === key) box.checked = true;
        if (key === "deep" && box.value === "standard") box.checked = false;
      }
      if ($('[role="alert"]').textContent) validate();
      if (key === "regular") field("frequency").value = "repeat";
    };
  const dialog = $("dialog");
  for (const tile of all(".tile"))
    tile.onclick = () => {
      const image = tile.querySelector("img").cloneNode();
      image.loading = "eager";
      dialog.querySelector("div").replaceChildren(image);
      dialog.showModal();
    };
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest("button")) dialog.close();
  };
  observer?.disconnect();
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { rootMargin: "50px" },
    );
    all(".reveal").forEach((el) => observer.observe(el));
  }
  scrollState();
}
bind();
try {
  if (lang === "en" && localStorage.getItem("island-language") === "es")
    changeLanguage("es", true);
} catch {}
root.addEventListener("click", (e) => {
  const button = e.target.closest("[data-lang]");
  if (button) {
    const next = button.dataset.lang;
    try {
      localStorage.setItem("island-language", next);
    } catch {}
    if (next === "en" && /\/es(?:\.html)?$/.test(location.pathname)) {
      history.replaceState(null, "", "./" + location.search + location.hash);
    }
    changeLanguage(next);
  }
  if (!e.target.closest(".menu")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!header.contains(e.target)) toggleMenu(false);
});
window.addEventListener("scroll", scrollState, { passive: true });
window.addEventListener("resize", scrollState);
