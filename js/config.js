export const business = {
  name: "Island Reset VI",
  phone: "+1 (340) 473-9222",
  location: {
    en: "St. Thomas, U.S. Virgin Islands",
    es: "St. Thomas, Islas Vírgenes de los Estados Unidos",
  },
  tagline: {
    en: "Fresh spaces. Five-star stays.",
    es: "Espacios impecables. Estadías de cinco estrellas.",
  },
  domain: "", // Full public URL including any deployment subdirectory
  email: "islandresetvi@gmail.com",
  facebook: "",
  instagram: "",
  areas: [
    "Charlotte Amalie",
    "Red Hook",
    "East End",
    "Smith Bay",
    "Peterborg",
    "Magens Bay",
    "Mandahl",
    "Northside",
    "Frenchman’s Bay",
    "Southside",
    "Sapphire Beach",
    "Cowpet Bay",
    "Nazareth",
    "West End",
  ],
  beforeAfter: [], // Pairs of image paths with bilingual alt text. See README.
};
const digits = business.phone.replace(/\D/g, "");
export const links = {
  call: "tel:+" + digits,
  sms: "sms:+" + digits,
  wa: "https://wa.me/" + digits,
};
export const prices = {
  base: [95, 125, 175, 250, 325, 425, null],
  laundry: 25,
  bath: 25,
  patio: 35,
  fridge: 35,
  oven: 45,
  grill: 50,
  supplies: 35,
  inspection: 50,
  emergency: 25,
  deep: 50, // percentages
};
export const extras = [
  "patio",
  "fridge",
  "oven",
  "grill",
  "supplies",
  "inspection",
  "emergency",
];
