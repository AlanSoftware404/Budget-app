import React, {useMemo, useState} from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBudgetStore } from '@/store/budgetStore';
import {useTheme} from '@/hooks/useTheme';
import { MONTHS } from '@/constants/months';
import {makeStyles} from "@/app/edit-budget.styles";
import {formatCurrency} from '@/utils/currency';
import {parseAmount, toAmountInput} from '@/utils/amount';

export default function EditBudget() {

    const router = useRouter();
    const {colors} = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);
    const budgets = useBudgetStore(state => state.budgets);
    const activeBudgetId = useBudgetStore(state => state.activeBudgetId);
    const updateBudgetAmount = useBudgetStore(state => state.updateBudgetAmount);

    const budget = budgets.find(b => b.id === activeBudgetId) ?? null;

    const [amount, setAmount] = useState(budget ? toAmountInput(budget.totalAmount) : '');

    const isValid = () => {
        const amountNum = parseAmount(amount);
        return !isNaN(amountNum) && amountNum > 0;
    };

    const handleSave = () => {
        if (!isValid() || !budget) return;
        updateBudgetAmount(budget.id, parseAmount(amount));
        router.back();
    };

    return (
        <KeyboardAvoidingView
            style={styles.root}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.handle} />

            <View style={styles.content}>
                <Text style={styles.title}>Modifier le budget</Text>
                <Text style={styles.subtitle}>
                    {MONTHS[(budget?.month ?? 1) - 1]} {budget?.year}
                </Text>

                <Text style={styles.currentLabel}>
                    Budget actuel : {formatCurrency(budget?.totalAmount ?? 0)}
                    {'\n'}Ajuste cette enveloppe si tes revenus ou tes priorités changent ce mois-ci.
                </Text>

                {/* Champ montant */}
                <View style={styles.field}>
                    <Text style={styles.label}>Nouveau montant</Text>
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

                <TouchableOpacity
                    style={[styles.button, !isValid() && styles.buttonDisabled]}
                    onPress={handleSave}
                    disabled={!isValid()}
                >
                    <Text style={styles.buttonText}>Enregistrer</Text>
                </TouchableOpacity>

            </View>
        </KeyboardAvoidingView>
    );
}