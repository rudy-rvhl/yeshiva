/** French spellings of the parashiot, keyed by Hebcal's English (Sephardic) names. */
const map: Record<string, string> = {
  Bereshit: "Béréchit", Noach: "Noa'h", "Lech-Lecha": "Lekh Lekha", Vayera: "Vayéra",
  "Chayei Sara": "'Hayé Sarah", Toldot: "Toledot", Vayetzei: "Vayétsé", Vayishlach: "Vayichla'h",
  Vayeshev: "Vayéchev", Miketz: "Mikets", Vayigash: "Vayigach", Vayechi: "Vaye'hi",
  Shemot: "Chemot", Vaera: "Vaéra", Bo: "Bo", Beshalach: "Bechala'h", Yitro: "Yitro",
  Mishpatim: "Michpatim", Terumah: "Terouma", Tetzaveh: "Tetsavé", "Ki Tisa": "Ki Tissa",
  Vayakhel: "Vayakhel", Pekudei: "Pekoudé", Vayikra: "Vayikra", Tzav: "Tsav", Shmini: "Chemini",
  Tazria: "Tazria", Metzora: "Metsora", "Achrei Mot": "A'haré Mot", Kedoshim: "Kedochim",
  Emor: "Emor", Behar: "Behar", Bechukotai: "Be'houkotaï", Bamidbar: "Bamidbar", Nasso: "Nasso",
  "Beha'alotcha": "Behaalotekha", "Sh'lach": "Chela'h Lekha", Korach: "Kora'h", Chukat: "'Houkat",
  Balak: "Balak", Pinchas: "Pin'has", Matot: "Matot", Masei: "Massé", Devarim: "Devarim",
  Vaetchanan: "Vaet'hanan", Eikev: "Ekev", "Re'eh": "Réé", Shoftim: "Choftim",
  "Ki Teitzei": "Ki Tétsé", "Ki Tavo": "Ki Tavo", Nitzavim: "Nitsavim", Vayeilech: "Vayélekh",
  "Ha'azinu": "Haazinou", "Vezot Haberakhah": "Vezot Haberakha",
};

/** "Parashat Vayakhel-Pekudei" → "Paracha Vayakhel-Pekoudé" */
export function parashaToFrench(english: string): string {
  const name = english.replace(/^Parashat\s+/i, "").trim();
  if (map[name]) return `Paracha ${map[name]}`;
  const parts = name.split("-");
  // combined portions: try to split into two known names
  for (let i = 1; i < parts.length; i++) {
    const a = parts.slice(0, i).join("-");
    const b = parts.slice(i).join("-");
    if (map[a] && map[b]) return `Paracha ${map[a]}-${map[b]}`;
  }
  return `Paracha ${name}`;
}

/** French names for common holidays (falls back to the English title). */
const holidays: [RegExp, string][] = [
  [/^Rosh Hashana/i, "Roch Hachana"], [/^Yom Kippur/i, "Yom Kippour"], [/^Sukkot/i, "Souccot"],
  [/^Shmini Atzeret/i, "Chemini Atsérèt"], [/^Simchat Torah/i, "Sim'hat Torah"],
  [/^Chanukah/i, "'Hanoucca"], [/^Asara B'Tevet/i, "Jeûne du 10 Tévet"], [/^Tu BiShvat/i, "Tou Bichvat"],
  [/^Ta'anit Esther/i, "Jeûne d'Esther"], [/^Purim/i, "Pourim"], [/^Shushan Purim/i, "Pourim de Suse"],
  [/^Pesach/i, "Pessa'h"], [/^Lag BaOmer/i, "Lag Baomer"], [/^Shavuot/i, "Chavouot"],
  [/^Tzom Tammuz/i, "Jeûne du 17 Tamouz"], [/^Tish'a B'Av/i, "Ticha Béav"], [/^Erev /i, "Veille de "],
  [/^Rosh Chodesh/i, "Roch 'Hodech"], [/^Shabbat /i, "Chabbat "], [/^Yom HaShoah/i, "Yom Hachoah"],
  [/^Yom HaZikaron/i, "Yom Hazikaron"], [/^Yom HaAtzma'ut/i, "Yom Haatsmaout"],
  [/^Yom Yerushalayim/i, "Yom Yerouchalayim"], [/^Tzom Gedaliah/i, "Jeûne de Guédalia"],
  [/^Leil Selichot/i, "Nuit des Seli'hot"], [/^Pesach Sheni/i, "Pessa'h Chéni"], [/^Tu B'Av/i, "Tou Béav"],
];

const months: Record<string, string> = {
  Nisan: "Nissan", Iyyar: "Iyar", Sivan: "Sivan", Tamuz: "Tamouz", Av: "Av", Elul: "Elloul",
  Tishrei: "Tichri", Cheshvan: "'Hechvan", Kislev: "Kislev", Tevet: "Tévet", "Sh'vat": "Chevat", "Sh’vat": "Chevat",
  Adar: "Adar", "Adar I": "Adar I", "Adar II": "Adar II",
};

export function holidayToFrench(english: string): string {
  // Pesach Sheni must match before Pesach
  const ordered = [...holidays].sort((a, b) => b[0].source.length - a[0].source.length);
  for (const [re, fr] of ordered) {
    if (re.test(english)) {
      let out = english.replace(re, fr);
      out = hebrewMonthToFrench(out);
      return out.replace(/\bChanukah\b/, "'Hanoucca").replace(/Candle/, "Bougie").replace(/Candles/, "Bougies");
    }
  }
  return english;
}

export function hebrewMonthToFrench(s: string): string {
  let out = s;
  for (const [en, f] of Object.entries(months).sort((a, b) => b[0].length - a[0].length))
    out = out.replace(new RegExp(`(?<![A-Za-z])${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`, "g"), f);
  return out;
}
