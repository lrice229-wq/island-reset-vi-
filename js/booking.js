import { business, links, extras } from "./config.js";
import { breakdown } from "./calculator.js";

export function messageLink(
  channel,
  text,
  agent = "",
  touch = 0,
  subject = "",
) {
  if (channel === "email" && business.email) {
    return (
      "mailto:" +
      business.email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(text)
    );
  }
  const ios =
    /iPad|iPhone|iPod/.test(agent) || (/Macintosh/.test(agent) && touch > 1);
  return (
    links[channel] +
    (channel === "wa" ? "?text=" : ios ? "&body=" : "?body=") +
    encodeURIComponent(text)
  );
}

export function estimateMessage(s, t) {
  const selections = [
    t.sizes[s.bed],
    t.options[s.clean],
    ...["bath", "laundry"]
      .filter((id) => Number(s[id]))
      .map((id) => t.options[id] + " × " + s[id]),
    ...extras.filter((id) => s[id]).map((id) => t.options[id]),
  ];
  return [
    t.greeting,
    selections.join(", "),
    ...breakdown(s, t).map((row) => row.join(": ")),
    s.supplies ? t.purchases : "",
    t.provisional,
  ]
    .filter(Boolean)
    .join("\n");
}

export function quoteMessage(fields, t) {
  const details = Object.entries(t.fields).flatMap(([key, label]) => {
    const value = fields[key];
    if (!value || (key === "services" && !value.length)) return [];
    let display = value;
    if (key === "services")
      display = value.map((id) => t.choices[id]).join(", ");
    else if (key === "bedrooms") display = t.sizes[value];
    else if (t.values[key]) display = t.values[key][value];
    return label + ": " + display;
  });
  return [t.greeting, ...details].join("\n");
}
export function invalid(field) {
  const value = field.value.trim();
  if (field.required && !value) return true;
  if (field.name === "phone" && value)
    return (
      !/^[+()\d.\s-]+$/.test(value) ||
      !/^\d{7,15}$/.test(value.replace(/\D/g, ""))
    );
  return !field.validity.valid;
}
export function localDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/St_Thomas",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const date = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return [date.year, date.month, date.day].join("-");
}
