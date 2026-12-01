export const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

/**
 * Renvoie "de mars" ou "d’avril" selon que le mois commence par une voyelle
 * (élision : avril, août, octobre).
 */
export const monthWithDe = (month: number, lowercase = false): string => {
  const name = MONTHS[month - 1] ?? '';
  const displayed = lowercase ? name.toLowerCase() : name;
  return /^[aeiouyàâéèêëîïôûü]/i.test(name) ? `d’${displayed}` : `de ${displayed}`;
};
