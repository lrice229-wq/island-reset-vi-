import { prices, extras } from "./config.js";

export const defaults = { bed: 0, bath: 0, laundry: 0, clean: "standard" };
export function estimate(selection) {
  const base = prices.base[selection.bed];
  if (base == null) return { items: [], total: null };
  const items = [["base", base]];
  if (selection.clean === "deep")
    items.push(["deep", (base * prices.deep) / 100]);
  for (const id of ["bath", "laundry", ...extras]) {
    if (!selection[id] || id === "emergency") continue;
    const count = ["bath", "laundry"].includes(id) ? Number(selection[id]) : 1;
    items.push([id, prices[id] * count, count]);
  }
  const subtotal = items.reduce((sum, [, value]) => sum + value, 0);
  const fee = selection.emergency
    ? Math.round(subtotal * prices.emergency) / 100
    : 0;
  if (selection.emergency) items.push(["emergency", fee]);
  return { items, total: Math.round((subtotal + fee) * 100) / 100 };
}
export function money(value) {
  return "$" + (Number.isInteger(value) ? value : value.toFixed(2));
}
export function breakdown(s, t) {
  const { items, total } = estimate(s);
  return items
    .map(([id, amount, count]) => [
      id === "base"
        ? t.sizes[s.bed]
        : t.options[id] + (count > 1 ? " × " + count : ""),
      money(amount),
    ])
    .concat([[t.total, total === null ? t.custom : money(total) + " USD"]]);
}
