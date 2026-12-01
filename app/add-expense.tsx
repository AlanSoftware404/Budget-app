import React, {useMemo, useState} from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useBudgetStore } from '@/store/budgetStore';
import {useTheme} from '@/hooks/useTheme';
import {makeStyles} from './add-expense.styles';
import {isValidAmount, parseAmount, toAmountInput} from '@/utils/amount';

const EMOJIS = [
    '🛒', '🧃', '🥩', '🍕', '☕', '🥗', '🍰', '🥤',
    '🚗', '⛽', '🚌', '✈️', '🎮', '🎬', '📱', '👗',
    '💊', '🏋️', '🎁', '📚', '🏠', '💡', '🐶', '🍺',
];

export default function AddExpense() {

    const router = useRouter();
    const {colors} = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);

    // categoryId : création depuis l'écran détail
    // expenseId : présent uniquement en mode édition
    const { categoryId, expenseId } = useLocalSearchParams<{ categoryId?: string; expenseId?: string }>();

    const addExpense = useBudgetStore(state => state.addExpense);
    const updateExpense = useBudgetStore(state => state.updateExpense);
    const budgets = useBudgetStore(state => state.budgets);
    const activeBudgetId = useBudgetStore(state => state.activeBudgetId);

    const budget = budgets.find(b => b.id === activeBudgetId) ?? null;
    const existingExpense = useMemo(
        () => budget?.expenses.find(e => e.id === expenseId) ?? null,
        [budget, expenseId]
    );
    const isEditMode = Boolean(existingExpense);

    const [label, setLabel] = useState(existingExpense?.label ?? '');
    const [amount, setAmount] = useState(existingExpense ? toAmountInput(existingExpense.amount) : '');
    const [selectedEmoji, setSelectedEmoji] = useState(existingExpense?.emoji ?? '🛒');

    // Si l'emoji de la dépense n'est plus dans la grille, on l'ajoute en tête pour qu'il reste sélectionnable
    const emojis = useMemo(
        () => (existingExpense && !EMOJIS.includes(existingExpense.emoji) ? [existingExpense.emoji, ...EMOJIS] : EMOJIS),
        [existingExpense]
    );

    const isValid = () => label.trim().length > 0 && isValidAmount(amount);

    const handleSubmit = () => {
        if (!isValid() || !budget) return;

        if (isEditMode && existingExpense) {
            updateExpense(budget.id, existingExpense.id, {
                label: label.trim(),
                emoji: selectedEmoji,
                amount: parseAmount(amount),
            });
        } else {
            if (!categoryId) return;
            addExpense(budget.id, {
                categoryId,
                label: label.trim(),
                emoji: selectedEmoji,
                amount: parseAmount(amount),
            });
        }

        router.back();
    };

    return (
        <KeyboardAvoidingView
            style={styles.root}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.handle} />

            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>{isEditMode ? 'Modifier la dépense' : 'Nouvelle dépense'}</Text>
                <Text style={styles.subtitle}>
                    {isEditMode
                        ? 'Corrige le montant, le libellé ou l’icône de cette dépense.'
                        : 'Ajoute une dépense à cette catégorie pour garder une vision claire de ce qu’il te reste.'}
                </Text>

                <View style={styles.sectionCard}>
                    {/* ── MONTANT ── */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Montant</Text>
                        <View style={styles.amountDisplay}>
                            <Text style={styles.currency}>€</Text>
                            <TextInput
                                style={styles.amountInput}
                                placeholder="0"
                                placeholderTextColor={colors.textMuted}
                                keyboardType="decimal-pad"
                                value={amount}
                                onChangeText={setAmount}
                                autoFocus
                            />
                        </View>
                    </View>

                    {/* ── LIBELLÉ ── */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Libellé</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex : Courses Monoprix"
                            placeholderTextColor={colors.textMuted}
                            value={label}
                            onChangeText={setLabel}
                        />
                        <Text style={styles.helperText}>Choisis un nom simple pour retrouver facilement cette dépense plus tard.</Text>
                    </View>

                    {/* ── EMOJI ── */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Icône</Text>
                        <View style={styles.emojiGrid}>
                            {emojis.map(emoji => (
                                <TouchableOpacity
                                    key={emoji}
                                    style={[
                                        styles.emojiBtn,
                                        selectedEmoji === emoji && styles.emojiBtnSelected,
                                    ]}
                                    onPress={() => setSelectedEmoji(emoji)}
                                >
                                    <Text style={styles.emojiText}>{emoji}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                {/* ── BOUTON ── */}
                <TouchableOpacity
                    style={[styles.button, !isValid() && styles.buttonDisabled]}
                    onPress={handleSubmit}
                    disabled={!isValid()}
                >
                    <Text style={styles.buttonText}>
                        {isEditMode ? 'Enregistrer les modifications' : 'Ajouter la dépense'}
                    </Text>
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}