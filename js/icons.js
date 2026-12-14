const paths = {
  email: "M2 5h20v14H2ZM2 5l10 8 10-8",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  upRight: "M5 19 19 5M6 5h13v13",
  down: "m5 9 7 7 7-7",
  close: "M5 5l14 14M5 19 19 5",
  menu: "M2 6h20M2 12h20M2 18h20",
  phone: "M7 3 5 3Q1 4 4 11t10 10q6 2 7-2v-3l-5-2-2 2q-4-1-6-6l2-2Z",
  sms: "M21 11a9 8 0 0 1-12 7.5L3 21l1.5-5A9 8 0 1 1 21 11ZM8 11h.1m3.8 0h.1m3.8 0h.1",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  quote: "M5 2h14v20H5zM9 8h6m-6 4h6m-6 4h3",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  check: "m4 12 5 5L20 6",
  reset: "M3 4v6h6m-6 0a9 9 0 1 1 1 7",
  wa: "M21.8 11.7a9.8 9.8 0 0 1-14.5 8.6L2 22l1.5-5.4A9.8 9.8 0 1 1 21.8 11.7Z",
};
export function icon(id) {
  const phone =
    id === "wa"
      ? '<path fill="currentColor" stroke="none" d="M7 7q.5-.9 2-.7l1.5 3q.2.5-1 1.7 1 2.4 4 3.5l1.3-1.6 3.3 1.6q0 2.6-2.9 3-4.4-.4-8-5.6Q5.4 9 7 7"/>'
      : "";
  return `<svg class="icon ${id}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/>${phone}</svg>`;
}
const illustrations = [
  [
    "M3 24 22 9l18 15M9 20v22h17M35 20v5M17 42V28h9v7",
    "M29 32a10 10 0 0 1 18 4m0-6v6h-6m6 6a10 10 0 0 1-18-4m0 6v-6h6",
  ],
  [
    "M21 9Q20 28 4 29q16 1 17 18 1-17 17-18Q22 28 21 9Z",
    "M37 3q-1 10-9 11 8 1 9 11 1-10 9-11-8-1-9-11ZM41 35q0 5-5 6 5 1 5 6 1-5 6-6-5-1-6-6Z",
  ],
  [
    "M24 41H9q-4 0-4-4V13q0-4 4-4h28q4 0 4 4v10M5 19h36M14 5v8M32 5v8M13 26h3m6 0h2m-11 7h3m6 0h1",
    "M48 36a11 11 0 1 1-22 0 11 11 0 0 1 22 0ZM37 29v7l5 3",
  ],
  [
    "M3 40h46M6 36a20 20 0 0 1 40 0ZM23 13a3 3 0 1 1 6 0l-1 3h-4ZM8 44h36M12 30q2-5 7-7",
    "M42 4q0 7-6 8 6 1 6 8 1-7 7-8-6-1-7-8ZM9 7q0 4-4 5 4 1 4 5 1-4 5-5-4-1-5-5Z",
  ],
  [
    "M3 23 24 6l20 16M9 19v24h14M38 17v6M17 43V28h9",
    "M38 24q6 5 11 5 0 13-11 19-11-6-11-19 5 0 11-5Zm-5 12 4 4 6-7",
  ],
];
export function illustration(i) {
  const [main, gold] = illustrations[i % 5];
  return `<svg class="illustration" aria-hidden="true" viewBox="0 0 52 52" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path stroke="currentColor" d="${main}"/><path stroke="#ae8545" d="${gold}"/></svg>`;
}
