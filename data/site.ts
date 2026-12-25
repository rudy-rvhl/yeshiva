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
  /** Rite and community */
  nusach: { fr: "Noussa'h Séfarade", en: "Nusach Sefardi" },
  community: {
    fr: "Yéchiva et Kollel francophones, accueillant des étudiants (ba'hourim) et des étudiants mariés (avrekhim).",
    en: "A French-speaking Yeshiva and Kollel, welcoming students (bachurim) and married students (avreichim).",
  },
  /** Live minyan schedule (also set in .env as ZMANIM_NOW_URL) */
  minyanimSource: "https://montreal.zmanim.now/beth-yosef-meir-rav-cremesi",

  contact: {
    addressLine1: "5771, avenue Eldridge",
    city: "Côte-Saint-Luc",
    province: "QC",
    postalCode: "H4W 2E1",
    country: { fr: "Canada", en: "Canada" },
    phone: "[(514) 000-0000]",
    phoneHref: "tel:+15140000000",
    email: "[info@votre-yeshiva.org]",
    // Map pin (latitude / longitude). Find them by right-clicking the building in Google Maps.
    coordinates: { lat: 45.46605, lng: -73.66973 },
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
    name: { fr: "Rav Israël-Méïr Crémisi", en: "Rabbi Israel-Meir Cremisi" },
    title: {
      fr: "Roch Yéchiva · Dayan au Beth Din de conversion de Montréal",
      en: "Rosh Yeshiva · Dayan at the Montreal Beth Din for conversion",
    },
    photo: "/assets/rosh-yeshiva.jpg", // optional, falls back to a monogram
    welcome: {
      fr: "Bienvenue à la Yéchiva Beit Yossef Meir. Notre Yéchiva et notre Kollel francophones accueillent ba'hourim et avrekhim dans une maison d'étude ouverte à chacun. Ici, la Guemara s'apprend avec rigueur, la prière se vit avec ferveur selon le Noussa'h Séfarade, et chaque élève trouve sa place dans la chaîne de la Torah. Venez étudier, prier et grandir avec nous.",
      en: "Welcome to Yeshiva Beit Yossef Meir. Our French-speaking Yeshiva and Kollel welcome bachurim and avreichim into a house of study open to everyone. Here, Gemara is learned with rigour, prayer is lived with devotion in the Sefardi tradition, and every student finds his place in the chain of Torah. Come learn, pray and grow with us.",
    },
    bio: {
      fr: "Le Rav Israël-Méïr Crémisi dirige la Yéchiva en tant que Roch Yéchiva et siège comme dayan au Beth Din de conversion de Montréal. Ses cours de Pensée juive, de Moussar et sur les fêtes sont suivis par un large public, notamment sur Torah-Box. [Compléter : parcours d'études, yéchivot fréquentées, années d'enseignement.]",
      en: "Rabbi Israel-Meir Cremisi leads the Yeshiva as Rosh Yeshiva and serves as a dayan on the Montreal Beth Din for conversion. His classes on Jewish thought, Mussar and the festivals reach a wide audience, notably on Torah-Box. [To complete: course of study, yeshivot attended, years of teaching.]",
    },
  },

  mission: {
    fr: "Transmettre, en français et selon le Noussa'h Séfarade, l'étude approfondie du Talmud et de la Halakha dans un cadre chaleureux, exigeant et accueillant — pour les ba'hourim de la Yéchiva comme pour les avrekhim du Kollel — afin de former des hommes de Torah et de 'Hessed au service de toute la communauté.",
    en: "To transmit — in French and in the Sefardi tradition — in-depth study of Talmud and Halacha in a warm, demanding and welcoming setting, for the Yeshiva's bachurim and the Kollel's avreichim alike, raising men of Torah and kindness in service of the entire community.",
  },

  history: {
    fr: "[Historique de la Yeshiva : année de fondation, fondateurs, étapes marquantes, nom en mémoire de qui la Yeshiva a été nommée.]",
    en: "[History of the Yeshiva: founding year, founders, milestones, and in whose memory the Yeshiva is named.]",
  },

  // Additional leadership / faculty shown on the About page
  leadership: [
    {
      name: { fr: "Rav Éphraïm Crémisi", en: "Rabbi Ephraim Cremisi" },
      role: { fr: "Roch Kollel · Dayan", en: "Rosh Kollel · Dayan" },
      bio: {
        fr: "Le Rav Éphraïm Crémisi dirige le Kollel et siège comme dayan. Ses chiourim de Halakha pratique (maasser, Pessa'h, séfirat ha'Omer, ché'hita, 'halav Israël…) sont disponibles dans notre vidéothèque.",
        en: "Rabbi Ephraim Cremisi heads the Kollel and serves as a dayan. His practical Halacha shiurim (maaser, Pesach, Sefirat HaOmer, shechita, chalav Yisrael…) are available in our video library.",
      },
    },
  ],
} as const;

export type Site = typeof site;
