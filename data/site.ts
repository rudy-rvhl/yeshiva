/**
 * ───────────────────────────────────────────────────────────────
 *  YESHIVA INFORMATION — edit the values below, save, and redeploy.
 *  Every bilingual text has a French (fr) and English (en) version.
 *  Values in [brackets] are placeholders waiting for real details.
 * ───────────────────────────────────────────────────────────────
 */
export const site = {
  name: { fr: "Yeshiva Beit Yossef Meir", en: "Yeshiva Beit Yossef Meir" },
  hebrewName: "בית יוסף מאיר",
  tagline: { fr: "Études Talmudiques", en: "Talmudic Studies" },

  contact: {
    addressLine1: "[Adresse — Address]",
    city: "Côte Saint-Luc",
    province: "QC",
    postalCode: "[H4W 0A0]",
    country: { fr: "Canada", en: "Canada" },
    phone: "[(514) 000-0000]",
    phoneHref: "tel:+15140000000",
    email: "[info@votre-yeshiva.org]",
    // Map pin (latitude / longitude). Find them by right-clicking the building in Google Maps.
    coordinates: { lat: 45.4747, lng: -73.6553 },
  },

  // WhatsApp group invite link (WhatsApp → group → Invite via link)
  whatsappGroupUrl: "https://chat.whatsapp.com/REPLACE_WITH_INVITE_CODE",

  social: {
    youtube: "https://www.youtube.com/@REPLACE",
    // Leave empty ("") to hide an icon
    instagram: "",
    facebook: "",
  },

  // Canadian registered charity number, shown on the donation page
  charityNumber: "[000000000 RR 0001]",

  roshYeshiva: {
    name: { fr: "Rav [Nom du Roch Yechiva]", en: "Rabbi [Rosh Yeshiva Name]" },
    title: { fr: "Roch Yechiva", en: "Rosh Yeshiva" },
    photo: "/assets/rosh-yeshiva.jpg", // optional, falls back to a monogram
    welcome: {
      fr: "Bienvenue à la Yeshiva Beit Yossef Meir. Notre maison d'étude est ouverte à chacun : jeunes et moins jeunes, débutants et érudits. Ici, la Guemara s'apprend avec rigueur, la prière se vit avec ferveur, et chaque élève trouve sa place dans la chaîne de la Torah. Venez étudier, prier et grandir avec nous.",
      en: "Welcome to Yeshiva Beit Yossef Meir. Our house of study is open to everyone — young and old, beginners and scholars alike. Here, Gemara is learned with rigour, prayer is lived with devotion, and every student finds his place in the chain of Torah. Come learn, pray and grow with us.",
    },
    bio: {
      fr: "[Biographie du Roch Yechiva : parcours d'études, yechivot fréquentées, années d'enseignement, ouvrages publiés.]",
      en: "[Rosh Yeshiva biography: course of study, yeshivot attended, years of teaching, published works.]",
    },
  },

  mission: {
    fr: "Transmettre l'étude approfondie du Talmud et de la Halakha dans un cadre chaleureux, exigeant et accueillant, afin de former des hommes de Torah, de Michna et de 'Hessed au service de toute la communauté.",
    en: "To transmit in-depth study of Talmud and Halacha in a warm, demanding and welcoming setting, raising men of Torah, Mishnah and kindness in service of the entire community.",
  },

  history: {
    fr: "[Historique de la Yeshiva : année de fondation, fondateurs, étapes marquantes, nom en mémoire de qui la Yeshiva a été nommée.]",
    en: "[History of the Yeshiva: founding year, founders, milestones, and in whose memory the Yeshiva is named.]",
  },

  // Additional leadership / faculty shown on the About page
  leadership: [
    {
      name: { fr: "Rav [Nom]", en: "Rabbi [Name]" },
      role: { fr: "Maguid Chiour", en: "Maggid Shiur" },
      bio: { fr: "[Courte présentation]", en: "[Short bio]" },
    },
    {
      name: { fr: "M. [Nom]", en: "Mr. [Name]" },
      role: { fr: "Président", en: "President" },
      bio: { fr: "[Courte présentation]", en: "[Short bio]" },
    },
  ],
} as const;

export type Site = typeof site;
