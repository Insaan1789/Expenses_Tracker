/**
 * storage.js
 * Handles interactions with localStorage.
 */

import { Constants, AppState } from './state.js';

/**

/**
 * Retrieves expenses from localStorage.
 * @returns {Array} List of expenses.
 */
export function getExpensesFromStorage() {
    try {
        const expenses = localStorage.getItem(Constants.STORAGE_KEYS.EXPENSES);
        return expenses ? JSON.parse(expenses) : [];
    } catch (error) {
        console.error('Error retrieving expenses from storage:', error);
        return [];
    }
}

/**
 * Saves expenses to localStorage.
 * @param {Array} expenses - List of expenses to save.
 */
export function saveExpensesToStorage(expenses) {
    try {
        localStorage.setItem(Constants.STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
    } catch (error) {
        console.error('Error saving expenses to storage:', error);
    }
}

/**
 * Retrieves settings from localStorage.
 * @returns {Object} User settings.
 */
export function getSettingsFromStorage() {
    try {
        const settings = localStorage.getItem(Constants.STORAGE_KEYS.SETTINGS);
        return settings ? JSON.parse(settings) : AppState.settings; // Return default if not found
    } catch (error) {
        console.error('Error retrieving settings from storage:', error);
        return AppState.settings;
    }
}

/**
 * Saves settings to localStorage.
 * @param {Object} settings - User settings to save.
 */
export function saveSettingsToStorage(settings) {
    try {
        localStorage.setItem(Constants.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving settings to storage:', error);
    }
}

/**
 * Adds a new expense to storage.
 * @param {Object} expense - The expense object to add.
 * @returns {Array} Updated list of expenses.
 */
export function addExpenseToStorage(expense) {
    const expenses = getExpensesFromStorage();
    expenses.unshift(expense); // Add to beginning
    saveExpensesToStorage(expenses);
    return expenses;
}

/**
 * Updates an existing expense in storage.
 * @param {Object} updatedExpense - The updated expense object.
 * @returns {Array} Updated list of expenses.
 */
export function updateExpenseInStorage(updatedExpense) {
    let expenses = getExpensesFromStorage();
    expenses = expenses.map(exp => exp.id === updatedExpense.id ? updatedExpense : exp);
    saveExpensesToStorage(expenses);
    return expenses;
}

/**
 * Deletes an expense from storage.
 * @param {string} id - The ID of the expense to delete.
 * @returns {Array} Updated list of expenses.
 */
export function deleteExpenseFromStorage(id) {
    let expenses = getExpensesFromStorage();
    expenses = expenses.filter(exp => exp.id !== id);
    saveExpensesToStorage(expenses);
    return expenses;
}
