/**
 * Arrondit un montant au centime pour éviter les erreurs de virgule flottante
 * (ex : 0.1 + 0.2 = 0.30000000000000004).
 */
export const roundToCents = (value: number): number =>
    Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Convertit la saisie utilisateur en montant numérique.
 * Le clavier iOS/Android en français saisit une virgule ("12,50") :
 * parseFloat("12,50") renvoie 12 et ignore les centimes. On normalise donc
 * la virgule en point et on retire les espaces (ex : "3 200,50").
 * Renvoie NaN si la saisie n'est pas un montant valide.
 */
export const parseAmount = (input: string): number => {
    const normalized = input
        .trim()
        .replace(/[\s  ]/g, '')
        .replace(',', '.');

    if (!/^\d+(\.\d+)?$|^\.\d+$/.test(normalized)) return NaN;

    return roundToCents(Number(normalized));
};

/** Vrai si la saisie correspond à un montant strictement positif. */
export const isValidAmount = (input: string): boolean => {
    const value = parseAmount(input);
    return Number.isFinite(value) && value > 0;
};

/**
 * Formate un montant pour pré-remplir un champ de saisie (mode édition).
 * 12 → "12", 12.5 → "12,50"
 */
export const toAmountInput = (value: number): string => {
    const rounded = roundToCents(value);
    return Number.isInteger(rounded)
        ? String(rounded)
        : rounded.toFixed(2).replace('.', ',');
};
