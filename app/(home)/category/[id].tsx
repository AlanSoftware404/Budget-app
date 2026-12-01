import React, {useMemo} from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity, Alert,
} from 'react-native';
import {useRouter, useLocalSearchParams} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {makeStyles} from './[id].styles';
import {useBudgetStore} from "@/store/budgetStore";
import {useTheme} from '@/hooks/useTheme';
import {Expense} from "@/domain/entities/Budget";
import {SwipeableExpenseRow} from "@/components/SwipeableExpenseRow";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {formatCurrency} from '@/utils/currency';

const getCategoryColorMap = (colors: ReturnType<typeof useTheme>['colors']): Record<string, { base: string; dim: string }> => ({
    blue: {base: colors.blue, dim: colors.blueDim},
    purple: {base: colors.purple, dim: colors.purpleDim},
    orange: {base: colors.orange, dim: colors.orangeDim},
    pink: {base: colors.pink, dim: colors.pinkDim},
    danger: {base: colors.danger, dim: colors.dangerDim},
});

export default function CategoryDetail() {

    const router = useRouter();
    const insets = useSafeAreaInsets();
    const {colors} = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);
    const categoryColorMap = getCategoryColorMap(colors);

    // Récupère l'id depuis la route /category/[id]
    const {id} = useLocalSearchParams<{ id: string }>();

    // Selector réactif — comme dans le Home
    const budgets = useBudgetStore(state => state.budgets);
    const activeBudgetId = useBudgetStore(state => state.activeBudgetId);
    const budget = budgets.find(b => b.id === activeBudgetId) ?? null;

    const deleteCategory = useBudgetStore(state => state.deleteCategory);

    const deleteExpense = useBudgetStore(state => state.deleteExpense);

    const category = budget?.categories.find(c => c.id === id);

    // Dépenses filtrées pour cette catégorie uniquement
    const expenses = useMemo(() => {
        return budget?.expenses.filter(e => e.categoryId === id) ?? [];
    }, [budget, id]);

    // Calculs
    const totalSpent = useMemo(() => {
        return expenses.reduce((sum, e) => sum + e.amount, 0);
    }, [expenses]);

    const remaining = (category?.allocatedAmount ?? 0) - totalSpent;

    const progressPercent = category
        ? Math.max((remaining / category.allocatedAmount) * 100, 0)
        : 100;

    const progressColor = progressPercent <= 10
        ? colors.danger
        : progressPercent <= 30
            ? colors.warning
            : colors.accent;

    const colorSet = categoryColorMap[category?.color ?? 'blue'];
    const isOver = totalSpent > (category?.allocatedAmount ?? 0);

    // ── RENDU D'UNE LIGNE DE DÉPENSE ──
    const renderExpense = ({item}: { item: Expense }) => (
        <SwipeableExpenseRow
            item={item}
            onDelete={(id) => {
                if (budget) deleteExpense(budget.id, id);
            }}
            onPress={(expenseId) => router.push({
                pathname: '/add-expense' as any,
                params: {expenseId},
            })}
        />
    );

    const handleDelete = () => {
        Alert.alert(
            `Supprimer "${category?.name}" ?`,
            'Toutes les dépenses associées seront supprimées.',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: () => {
                        if (budget && category) {
                            deleteCategory(budget.id, category.id);
                            router.back(); // retourne au Home après suppression
                        }
                    },
                },
            ]
        );
    };

    if (!category) return null;

    return (
        <GestureHandlerRootView style={{flex: 1}}>
            <View style={[styles.root, {paddingTop: insets.top}]}>

                <FlatList
                    data={expenses}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}

                    ListHeaderComponent={
                        <View>

                            {/* ── HEADER ── */}
                            <View style={styles.header}>
                                <TouchableOpacity
                                    style={styles.backBtn}
                                    onPress={() => router.back()}
                                >
                                    <Text style={styles.backBtnText}>‹ Retour</Text>
                                </TouchableOpacity>

                                {/* ← Bouton supprimer */}
                                <TouchableOpacity onPress={handleDelete}>
                                    <Text style={styles.deleteBtn}>🗑 Supprimer</Text>
                                </TouchableOpacity>
                            </View>

                            {/* ── TITRE CATÉGORIE ── */}
                            <View style={styles.catHeader}>
                                <View style={[styles.catIcon, {backgroundColor: colorSet.dim}]}>
                                    <Text style={styles.catEmoji}>{category.emoji}</Text>
                                </View>
                                <View>
                                    <Text style={styles.catName}>{category.name}</Text>
                                    <Text style={styles.catCount}>
                                        {expenses.length} dépense{expenses.length > 1 ? 's' : ''} ce mois
                                    </Text>
                                </View>
                            </View>

                            {/* ── CARTE BUDGET ── */}
                            <View style={styles.budgetCard}>
                                <View style={styles.amountsRow}>
                                    <View style={styles.amountItem}>
                                        <Text style={styles.amountLabel}>Budget</Text>
                                        <Text style={styles.amountValue}>
                                            {formatCurrency(category.allocatedAmount)}
                                        </Text>
                                    </View>
                                    <View style={styles.amountDivider}/>
                                    <View style={styles.amountItem}>
                                        <Text style={styles.amountLabel}>Dépensé</Text>
                                        <Text style={[styles.amountValue, {color: colors.danger}]}>
                                            {formatCurrency(totalSpent)}
                                        </Text>
                                    </View>
                                    <View style={styles.amountDivider}/>
                                    <View style={styles.amountItem}>
                                        <Text style={styles.amountLabel}>Restant</Text>
                                        <Text style={[
                                            styles.amountValue,
                                            {color: isOver ? colors.danger : colors.accent}
                                        ]}>
                                            {formatCurrency(remaining)}
                                        </Text>
                                    </View>
                                </View>

                                {/* Barre de progression */}
                                <View style={styles.progressTrack}>
                                    <View style={[
                                        styles.progressFill,
                                        {
                                            width: `${progressPercent}%` as any,
                                            backgroundColor: progressColor,
                                        }
                                    ]}/>
                                </View>

                            </View>

                            {/* Titre section dépenses */}
                            <Text style={styles.sectionTitle}>Dépenses</Text>
                            {expenses.length > 0 && (
                                <Text style={styles.sectionHint}>
                                    Appuie sur une dépense pour la modifier, glisse vers la gauche pour la supprimer.
                                </Text>
                            )}

                        </View>
                    }

                    // État vide
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <Text style={styles.emptyText}>Aucune dépense pour l&#39;instant</Text>
                            <Text style={styles.emptySubText}>
                                Appuie sur le bouton ci-dessous pour ajouter ta première dépense
                            </Text>
                        </View>
                    }

                    renderItem={renderExpense}
                />

                {/* ── FAB AJOUTER DÉPENSE ── */}
                {/* Position absolute — flotte au dessus du contenu */}
                <TouchableOpacity
                    style={[styles.fab, {bottom: insets.bottom + 16}]}
                    onPress={() => router.push({
                        pathname: '/add-expense' as any,
                        params: {categoryId: id}
                    })}
                >
                    <Text style={styles.fabText}>＋ Ajouter une dépense</Text>
                </TouchableOpacity>

            </View>
        </GestureHandlerRootView>

    );
}