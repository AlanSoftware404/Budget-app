import {roundToCents} from '@/utils/amount';

export const formatCurrency = (
    amount: number,
    options?: {
        compact?: boolean;
        showCurrency?: boolean;
    }
) => {
    const {compact = false, showCurrency = true} = options ?? {};

    const rounded = roundToCents(amount);
    const normalizedAmount = Object.is(rounded, -0) ? 0 : rounded;

    // En mode compact, on masque les décimales uniquement pour les montants ronds
    // (1 250 €), mais on garde les centimes s'il y en a (1 250,50 €).
    const fractionDigits = compact && Number.isInteger(normalizedAmount) ? 0 : 2;

    const formatted = normalizedAmount.toLocaleString('fr-FR', {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
    });

    return showCurrency ? `${formatted} €` : formatted;
};
