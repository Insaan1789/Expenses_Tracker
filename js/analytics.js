/**
 * analytics.js
 * Handles calculations for dashboard and analytics visualizations.
 */

import { Constants } from './state.js';

/**
 * Calculates total spending by category.
 * @param {Array} expenses - List of expenses.
 * @returns {Object} Object with category names as keys and total amounts as values.
 */
export function calculateCategoryTotals(expenses) {
    const totals = {};

    // Initialize all categories with 0
    Object.keys(Constants.CATEGORIES).forEach(key => {
        totals[Constants.CATEGORIES[key]] = 0;
    });

    expenses.forEach(expense => {
        if (totals[expense.category] !== undefined) {
            totals[expense.category] += expense.amount;
        } else {
            // Handle custom or unknown categories if any
            totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
        }
    });

    return totals;
}

/**
 * Calculates monthly spending for the current year.
 * @param {Array} expenses - List of expenses.
 * @returns {Array} Array of 12 numbers representing total spending for each month (Jan-Dec).
 */
export function calculateMonthlySpending(expenses) {
    const currentYear = new Date().getFullYear();
    const monthlyTotals = new Array(12).fill(0);

    expenses.forEach(expense => {
        const date = new Date(expense.date);
        if (date.getFullYear() === currentYear) {
            monthlyTotals[date.getMonth()] += expense.amount;
        }
    });

    return monthlyTotals;
}

/**
 * Calculates total spent in a specific month.
 * @param {Array} expenses - List of expenses.
 * @param {number} month - Month index (0-11). Defaults to current month.
 * @param {number} year - Year. Defaults to current year.
 * @returns {number} Total spent.
 */
export function calculateTotalSpent(expenses, month = new Date().getMonth(), year = new Date().getFullYear()) {
    return expenses.reduce((total, expense) => {
        const date = new Date(expense.date);
        if (date.getMonth() === month && date.getFullYear() === year) {
            return total + expense.amount;
        }
        return total;
    }, 0);
}

/**
 * Determines budget status based on spending and limit.
 * @param {number} spent - Amount spent.
 * @param {number} limit - Budget limit.
 * @returns {Object} Status object { percentage, status: 'safe'|'caution'|'danger', color }.
 */
export function getBudgetStatus(spent, limit) {
    if (!limit || limit <= 0) return { percentage: 0, status: 'safe', color: 'var(--success)' };

    const percentage = Math.min((spent / limit) * 100, 100);
    let status = 'safe';
    let color = 'var(--success)';

    if (percentage >= 90) {
        status = 'danger';
        color = 'var(--danger)';
    } else if (percentage >= 75) {
        status = 'caution';
        color = 'var(--warning)';
    }

    return { percentage, status, color };
}
