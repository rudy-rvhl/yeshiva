/**
 * Donation presets. Amounts are in the donation currency (CAD by default).
 * Multiples of 18 (Chai — חי) are traditional.
 */
export const donationPresets = [18, 36, 72, 180, 360] as const;

/** Minimum and maximum allowed amount for a single donation */
export const donationLimits = { min: 5, max: 50000 };

/** "Parnas Hayom" — sponsor a day / week of Torah learning */
export const parnasHayom = {
  options: [
    { id: "day", amount: 180, label: { fr: "Une journée d'étude", en: "One day of learning" } },
    { id: "week", amount: 1000, label: { fr: "Une semaine d'étude", en: "One week of learning" } },
    { id: "month", amount: 3600, label: { fr: "Un mois d'étude", en: "One month of learning" } },
  ],
} as const;
