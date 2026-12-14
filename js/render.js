import { business as b, links, prices, extras } from "./config.js";
import { translations } from "./translations.js";
import { icon, illustration } from "./icons.js";
import { money, breakdown, defaults } from "./calculator.js";

const map = (array, fn) => array.map(fn).join("");
const arrow = icon("arrow");
const photo = (id, t) =>
  `<img loading="lazy" decoding="async" src="./assets/images/${id}.webp" alt="${t.alt[id]}" width="${id === "villa" ? 1902 : 555}" height="${id === "villa" ? 827 : 459}">`;
const heading = (label, title) =>
  `<div class="eyebrow">${label}</div><h2>${title}</h2>`;
const options = (values) =>
  map(
    Object.entries(values),
    ([value, label]) => `<option value="${value}">${label}</option>`,
  );
const check = (name, label, value = "on") =>
  `<label class="check"><input type="checkbox" name="${name}" value="${value}">${label}</label>`;
function brand() {
  return `<a href="#home" class="brand"><img src="./assets/logo.svg" width="62" height="51" alt=""><span>${b.name.replace(/ VI$/, " <span>VI</span>")}</span></a>`;
}
function header(t, lang) {
  return `<a class="skip" href="#main">${t.skip}</a>
 <header><div class="bar wrap">
 ${brand()}
 <nav id="navigation">${map(Object.entries(t.nav), ([id, label]) => `<a href="#${id}">${label}</a>`)}</nav>
 <div class="languages" role="group" aria-label="${t.language}">${map(["en", "es"], (l) => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`)}</div>
 <a class="btn gold" href="#contact">${t.quote} ${icon("upRight")}</a>
 <button class="menu" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}">${icon("menu")}${icon("close")}</button>
 </div></header>`;
}
function hero(t, lang) {
  return `<section class="hero" id="home">
 <picture>
 <source media="(max-width:650px)" srcset="./assets/images/villa-sm.webp">
 <img src="./assets/images/villa.webp" srcset="./assets/images/villa-md.webp 1200w, ./assets/images/villa.webp 1902w" sizes="100vw" fetchpriority="high" alt="${t.alt.villa}" width="1902" height="827">
 </picture>
 <div class="wrap hero-copy">
 <div class="eyebrow">${b.location[lang]}</div>
 <h1>${t.headline[0]} <em>${t.headline[1]}</em></h1>
 <p>${t.sub}</p>
 <div class="actions"><a class="btn aqua" href="#contact">${t.free} ${arrow}</a><a class="btn outline" href="${links.wa}">${icon("wa")}${t.whatsapp}</a></div>
 </div>
 <a class="explore" href="#highlights" aria-label="${t.explore}">${icon("down")}</a>
 <svg class="wave" viewBox="0 0 1440 54" preserveAspectRatio="none" aria-hidden="true"><path fill="#f8f6f0" d="M0 20Q310 64 702 31T1440 20V54H0Z"/></svg>
 </section>
 <div id="highlights"><ul class="wrap highlights">${map(t.highlights, (label, i) => `<li>${illustration(i)}<span>${label}</span></li>`)}</ul></div>`;
}
function services(t) {
  const images = [
    "suite",
    "living",
    "kitchen",
    "bath",
    "towels",
    "amenities",
    "villa",
    "suite",
    "kitchen",
    "living",
  ];
  return `<section id="services" class="wrap block reveal">
 <div class="section-head"><div>${heading(t.offerings, t.serviceTitle)}</div>
 <button class="text-button" id="show-all" aria-controls="cards" aria-expanded="false">${t.all} ${icon("down")}</button></div>
 <div id="cards">${map(
   Object.entries(t.services),
   ([key, [name, description]], i) => `<article class="service">
 ${photo(images[i], t)}<div><span>${illustration([0, 1, 4, 1, 3, 3, 4, 2, 0, 2][i])}</span>
 <h3>${name}</h3><p>${description}</p><a class="text-button" href="#contact" aria-label="${t.request}: ${name}" data-service="${key}">${t.request} ${arrow}</a></div></article>`,
 )}</div></section>`;
}
const row = ([label, value]) =>
  `<div class="row"><span>${label}</span><strong>${value}</strong></div>`;
function rates(t) {
  const costs = { laundry: t.perLoad, bath: t.each, supplies: t.purchases };
  return `<details class="rates"><summary>${t.rates}</summary>
 <div class="columns"><div><h3>${t.base}</h3>
 ${map(prices.base, (value, i) => row([t.sizes[i], value === null ? t.custom : t.from + " " + money(value)]))}</div>
 <div><h3>${t.addons}</h3>
 ${map(["laundry", "bath", ...extras, "deep"], (id) => row([t.options[id], ["deep", "emergency"].includes(id) ? "+" + prices[id] + "% " + (id === "deep" ? t.ofBase : t.ofSubtotal) : money(prices[id]) + " " + (costs[id] || "")]))}</div></div></details>`;
}
export function summary(s, t) {
  const lines = breakdown(s, t);
  const total = lines.pop();
  return (
    map(lines, row) +
    `<div class="total">${row(total)}</div>` +
    (s.bed >= 6 ? `<p>${t.customHelp}</p>` : "") +
    (s.supplies ? `<p>${t.purchases}</p>` : "")
  );
}
function pricing(t) {
  const counter = (id) =>
    `<label>${t.options[id]}<input name="${id}" type="number" value="0" min="0" max="999" inputmode="numeric"></label>`;
  return `<section id="pricing" class="tint"><div class="wrap block reveal">
 ${heading(t.priceKicker, t.priceTitle)}
 <p class="note">${t.disclaimer}</p>${rates(t)}
 <div class="calculator">
 <form id="calculator">
 <div class="columns">
 <label>${t.fields.bedrooms}<select name="bed">${options(t.sizes)}</select></label>
 <label>${t.cleaningType}<select name="clean">${options({ standard: t.options.standard, deep: t.options.deep + " (+" + prices.deep + "%)" })}</select></label>
 ${counter("bath")}${counter("laundry")}</div>
 <fieldset><legend>${t.addons}</legend><div class="checks">
 ${map(extras, (id) => check(id, t.options[id] + (id === "emergency" ? " (+" + prices.emergency + "%)" : "")))}</div></fieldset>
 <button class="text-button" type="reset">${icon("reset")}${t.reset}</button>
 </form>
 <aside class="estimate"><h3>${t.yourEstimate}</h3><div id="summary" aria-live="polite">${summary(defaults, t)}</div>
 <a class="btn aqua" href="#contact" id="request">${t.thisQuote}${arrow}</a>
 <button data-share="wa">${icon("wa")}${t.estimateWA}</button>
 <button data-share="sms">${icon("sms")}${t.estimateSMS}</button>
 <small>${t.handoff}</small></aside></div></div></section>`;
}
function managers(t) {
  return `<section class="wrap block managers reveal" id="managers">
 ${photo("living", t)}
 <div>${heading(t.managerLabel, t.managerTitle)}
 <p>${t.managerText}</p>
 <ul class="checks">${map(t.features, (item) => `<li>${icon("check")}${item}</li>`)}</ul>
 <a class="btn dark" data-service="regular" href="#contact">${t.packages}${arrow}</a></div></section>`;
}
function gallery(t, lang) {
  const ids = ["living", "suite", "bath", "kitchen", "villa"];
  const tile = (label, image) =>
    `<button class="tile" aria-label="${t.enlarge}: ${label}">${image}<span>${label}${icon("expand")}</span></button>`;
  return `<section class="tint" id="gallery"><div class="wrap block reveal">
 ${heading(t.inspiration, t.galleryTitle)}
 <div class="gallery">${map(ids, (id, i) => tile(t.categories[i], photo(id, t)))}</div>
 <p class="caption">${t.illustrative}</p>
 ${map(b.beforeAfter, (pair) => `<div class="columns">${map(["before", "after"], (key) => tile(t[key], `<img loading="lazy" src="${pair[key].src}" alt="${pair[key][lang]}">`))}</div>`)}
 <dialog aria-label="${t.inspiration}"><button aria-label="${t.close}">${icon("close")}</button><div></div></dialog>
 </div></section>`;
}
function info(t) {
  return `<section class="areas" id="areas"><div class="wrap block reveal">
 ${heading(t.areas, t.areaTitle)}
 <ul>${map(b.areas, (area) => `<li>${icon("pin")}${area}</li>`)}</ul>
 <p>${t.availability}</p></div></section>
 <section class="wrap block faq reveal" id="faq">
 ${heading(t.nav.faq, t.faqTitle)}
 ${map(t.faq, ([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)}</section>`;
}

function booking(t) {
  const attributes = {
    name: 'autocomplete="name" maxlength="100"',
    phone: 'type="tel" autocomplete="tel" maxlength="30"',
    email: 'type="email" autocomplete="email" maxlength="200"',
    property: 'maxlength="120"',
    address: 'maxlength="250"',
    bathrooms: 'type="number" min="0" max="999" step="0.5"',
    date: 'type="date"',
    checkout: 'type="time"',
    checkin: 'type="time"',
    loads: 'type="number" min="0" max="999"',
    extraBath: 'type="number" min="0" max="999"',
  };
  const field = (name) => {
    const required = [
      "name",
      "phone",
      "address",
      "type",
      "bedrooms",
      "bathrooms",
      "date",
      "frequency",
      "method",
      "language",
    ].includes(name);
    const values = name === "bedrooms" ? t.sizes : t.values[name];
    const attr = `name="${name}" aria-describedby="error-${name}" ${required ? "required" : ""}`;
    const control = values
      ? `<select ${attr}>${["type", "bedrooms"].includes(name) ? '<option value="">' + t.select + "</option>" : ""}${options(values)}</select>`
      : name === "notes"
        ? `<textarea ${attr} rows="3" maxlength="800"></textarea>`
        : `<input ${attr} ${attributes[name]}>`;
    return `<label class="${name === "notes" ? "wide" : ""}">${t.fields[name]}${required ? " *" : name === "email" ? " (" + t.optional + ")" : ""}${control}<small class="error" id="error-${name}"></small></label>`;
  };
  return `<section id="contact" class="tint"><div class="wrap block contact">
 <div>${heading(t.contact, t.booking)}<p>${t.intro}</p>
 <a class="number" href="${links.call}">${icon("phone")}${b.phone}</a>
 ${b.email ? `<a class="email" href="mailto:${b.email}">${icon("email")}${b.email}</a>` : ""}<p>* ${t.required}. ${t.timing}</p></div>
 <noscript>${t.noScript} <a href="${links.call}">${b.phone}</a></noscript><form id="booking" novalidate method="post">
 <div class="columns">${map(["name", "phone", "email", "property", "address", "type", "bedrooms", "bathrooms", "date", "frequency", "checkout", "checkin"], field)}</div>
 <fieldset aria-describedby="error-services"><legend>${t.fields.services} *</legend>
 <div class="checks">${map(Object.entries(t.choices), ([id, label]) => check("services", label, id))}</div>
 <small id="error-services" class="error"></small></fieldset>
 <div class="columns">${map(["extraBath", "loads", "notes", "method", "language"], field)}</div>
 <p>${t.privacy}</p><p id="handoff" tabindex="-1">${t.handoff}</p>
 <p role="alert" class="error"></p>
 <div class="actions"><button disabled class="btn dark" value="wa">${icon("wa")}${t.sendWA}</button>
 <button disabled class="btn line" value="sms">${icon("sms")}${t.sendSMS}</button>
 ${b.email ? `<button disabled class="btn line" value="email">${icon("email")}${t.sendEmail}</button>` : ""}</div>
 </form></div></section>`;
}
function footer(t, lang) {
  const channels = [
    ["call", t.call, "phone"],
    ["sms", t.sms, "sms"],
    ["wa", "WhatsApp", "wa"],
  ];
  return `<footer><div class="wrap"><div>${brand()}<p>${b.tagline[lang]}</p></div>
 <div class="footer-links">${map(channels, ([id, label]) => `<a href="${links[id]}">${label}</a>`)}
 ${b.email ? `<a href="mailto:${b.email}">${b.email}</a>` : ""}
 ${map(["facebook", "instagram"], (id) => (b[id] ? `<a href="${b[id]}">${id}</a>` : ""))}
 <a href="#home">${t.top} ↑</a></div></div></footer>
 <a href="${links.wa}" class="floating" aria-label="${t.whatsapp}">${icon("wa")}</a>
 <div class="sticky">${map([...channels, ["quote", t.quote, "quote"]], ([id, label, image]) => `<a href="${links[id] || "#contact"}">${icon(image)}${label}</a>`)}</div>`;
}
export function render(lang) {
  const t = translations[lang];
  return (
    header(t, lang) +
    '<main id="main">' +
    hero(t, lang) +
    services(t) +
    pricing(t) +
    managers(t) +
    gallery(t, lang) +
    info(t) +
    booking(t) +
    "</main>" +
    footer(t, lang)
  ).replace(/[ \t]+$/gm, "");
}
