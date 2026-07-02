export const CATEGORIES = [
  "Errands",
  "Moving & hauling",
  "Home repair",
  "Yard & garden",
  "Tech help",
  "Childcare",
  "Pet care",
  "Tutoring",
  "Food & cooking",
  "Transportation",
  "Tools & supplies",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];
