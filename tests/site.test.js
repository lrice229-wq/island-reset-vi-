import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { estimate, breakdown, defaults } from "../js/calculator.js";
import { translations } from "../js/translations.js";
import { messageLink, quoteMessage, estimateMessage } from "../js/booking.js";
import { links, business } from "../js/config.js";
import { render } from "../js/render.js";

test("every combination of bedroom count, cleaning, add-ons, emergency and sample quantities", () => {
  let cases = 0;
  for (const [bed, base] of [95, 125, 175, 250, 325, 425].entries()) {
    for (const bath of [0, 1, 4])
      for (const laundry of [0, 1, 3])
        for (let mask = 0; mask < 256; mask++) {
          const selection = {
            bed,
            bath,
            laundry,
            clean: mask & 1 ? "deep" : "standard",
            emergency: !!(mask & 2),
          };
          let sum = base * (mask & 1 ? 1.5 : 1) + 25 * (bath + laundry);
          const addOns = {
            patio: 35,
            fridge: 35,
            oven: 45,
            grill: 50,
            supplies: 35,
            inspection: 50,
          };
          let bit = 4;
          for (const [key, cost] of Object.entries(addOns)) {
            if (mask & bit) {
              selection[key] = "on";
              sum += cost;
            }
            bit *= 2;
          }
          const expected = Math.round(sum * (mask & 2 ? 125 : 100)) / 100;
          const { total, items } = estimate(selection);
          assert.equal(total, expected, JSON.stringify(selection));
          assert.equal(
            items.reduce((a, [, n]) => a + n, 0),
            expected,
          );
          cases++;
        }
  }
  assert.equal(cases, 13824);
});
test("studio deep + emergency rounds half cents once and shows both fees", () => {
  assert.deepEqual(estimate({ ...defaults, clean: "deep", emergency: true }), {
    items: [
      ["base", 95],
      ["deep", 47.5],
      ["emergency", 35.63],
    ],
    total: 178.13,
  });
});
test("six or more bedrooms never returns a fixed estimate", () => {
  for (const bed of [6, "6", 8]) {
    const s = { bed, clean: "deep", laundry: 2, emergency: true };
    assert.deepEqual(estimate(s), { items: [], total: null });
    assert.equal(breakdown(s, translations.es)[0][1], translations.es.custom);
  }
});
test("telephone and prefilled message URI formats", () => {
  assert.deepEqual(links, {
    call: "tel:+13404739222",
    sms: "sms:+13404739222",
    wa: "https://wa.me/13404739222",
  });
  const message = "A&B? + #4\n¡Sí!";
  const body = encodeURIComponent(message);
  assert.equal(messageLink("wa", message), links.wa + "?text=" + body);
  for (const agent of ["iPhone", "iPad", "iPod", "Macintosh"])
    assert.equal(
      messageLink("sms", message, agent, 5),
      links.sms + "&body=" + body,
    );
  assert.equal(
    messageLink("sms", message, "Android"),
    links.sms + "?body=" + body,
  );
});
test("localized email drafts use the configured address and encoded fields", () => {
  if (!business.email) return;
  for (const [lang, t] of Object.entries(translations)) {
    const draft = quoteMessage({ name: "A&B", notes: "¡Sí!" }, t);
    const url = new URL(messageLink("email", draft, "", 0, t.subject));
    assert.equal(url.protocol, "mailto:");
    assert.equal(url.pathname, business.email);
    assert.equal(url.searchParams.get("subject"), t.subject);
    assert.equal(url.searchParams.get("body"), draft);
    assert.ok(render(lang).includes('href="mailto:' + business.email + '"'));
  }
});
test("both quote drafts preserve details and omit blank fields", () => {
  for (const t of Object.values(translations)) {
    const draft = quoteMessage(
      {
        name: "Isa Pérez",
        bedrooms: "0",
        type: "villa",
        services: ["turnover", "deep"],
        email: "",
        notes: "A & B",
        method: "call",
      },
      t,
    );
    for (const text of [
      "Isa Pérez",
      t.sizes[0],
      t.choices.turnover,
      t.options.deep,
      "A & B",
      t.values.method.call,
    ])
      assert.ok(draft.includes(text));
    assert.ok(!draft.includes(t.fields.email));
    const large = estimateMessage(
      { ...defaults, bed: "6", laundry: 3, supplies: true },
      t,
    );
    assert.ok(
      large.includes(t.custom) &&
        large.includes(t.purchases) &&
        large.includes("× 3") &&
        !large.includes("$"),
    );
  }
});
test("matching translations and site content", () => {
  const shape = (obj) =>
    typeof obj === "object"
      ? Object.fromEntries(
          Object.entries(obj).map(([key, val]) => [key, shape(val)]),
        )
      : typeof obj;
  assert.deepEqual(shape(translations.en), shape(translations.es));
  for (const lang of ["en", "es"]) {
    const html = render(lang);
    assert.doesNotMatch(html, /undefined|\bNaN\b/);
    assert.equal(Object.keys(translations[lang].services).length, 10);
    assert.equal(translations[lang].faq.length, 10);
    for (const area of business.areas) assert.ok(html.includes(area));
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(html.includes('id="' + id + '"'));
    for (const [, src] of html.matchAll(/src="([^"]+)"/g))
      assert.ok(existsSync(src), src);
  }
});
test("built page matches templates and metadata", () => {
  const html = readFileSync("index.html", "utf8");
  assert.ok(html.includes(render("en")));
  const schema = JSON.parse(html.match(/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema.name, business.name);
  assert.ok(!schema.address && !schema.aggregateRating && !schema.openingHours);
  assert.equal(html.includes('rel="canonical"'), !!business.domain);
});
