/**
 * expenseController.js
 * Handles business logic for managing expenses: CRUD, Search, Filter, Sort, Pagination.
 */

import { AppState, Constants } from './state.js';
import { getExpensesFromStorage, saveExpensesToStorage, addExpenseToStorage, updateExpenseInStorage, deleteExpenseFromStorage } from './storage.js';
import { generateID, formatDate } from './utils.js';

/**
 * Adds a new expense.
 * @param {Object} formData - The expense data from the form.
 * @returns {Object} The created expense object.
 */
export function addExpense(formData) {
    const newExpense = {
        id: generateID(),
        title: formData.title,
        amount: parseFloat(formData.amount),
        category: formData.category,
        date: formData.date,
        paymentMethod: formData.paymentMethod,
        tags: formData.tags || [],
        receiptFile: formData.receiptFile || null,
        notes: formData.notes || '',
        isRecurring: formData.isRecurring || false,
        createdAt: new Date().toISOString()
    };

    addExpenseToStorage(newExpense);
    return newExpense;
}

/**
 * Updates an existing expense.
 * @param {string} id - The ID of the expense to update.
 * @param {Object} updatedData - The new data to merge.
 * @returns {Object|null} The updated expense or null if not found.
 */
export function updateExpense(id, updatedData) {
    const expenses = getExpensesFromStorage();
    const existingExpense = expenses.find(e => e.id === id);

    if (!existingExpense) return null;

    const updatedExpense = { ...existingExpense, ...updatedData };
    updateExpenseInStorage(updatedExpense);
    return updatedExpense;
}

/**
 * Deletes an expense.
 * @param {string} id - The ID of the expense to delete.
 * @returns {boolean} True if deleted, false otherwise.
 */
export function deleteExpense(id) {
    return deleteExpenseFromStorage(id);
}

/**
 * Retrieves expenses based on current filters, sort, and pagination.
 * @returns {Object} An object containing the paginated expenses and pagination info.
 */
export function getExpenses() {
    let expenses = getExpensesFromStorage();
    const { filters, sort, pagination } = AppState;

    // 1. Filter
    expenses = expenses.filter(expense => {
        // Search
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            const matchesTitle = expense.title.toLowerCase().includes(query);
            const matchesNotes = expense.notes && expense.notes.toLowerCase().includes(query);
            if (!matchesTitle && !matchesNotes) return false;
        }

        // Category
        if (filters.category !== 'all' && expense.category !== filters.category) {
            return false;
        }

        // Payment Method
        if (filters.paymentMethod !== 'all' && expense.paymentMethod !== filters.paymentMethod) {
            return false;
        }

        // Date Range
        if (filters.dateRange !== 'all') {
            const expenseDate = new Date(expense.date);
            const now = new Date();
            let startDate;

            switch (filters.dateRange) {
                case 'this_month':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
                case 'last_month':
                    startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
                    if (expenseDate > endDate) return false;
                    break;
                case 'last_3_months':
                    startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
                    break;
                case 'this_year':
                    startDate = new Date(now.getFullYear(), 0, 1);
                    break;
            }

            if (startDate && expenseDate < startDate) return false;
        }

        return true;
    });

    // 2. Sort
    expenses.sort((a, b) => {
        switch (sort.sortBy) {
            case 'date_desc':
                return new Date(b.date) - new Date(a.date);
            case 'date_asc':
                return new Date(a.date) - new Date(b.date);
            case 'amount_desc':
                return b.amount - a.amount;
            case 'amount_asc':
                return a.amount - b.amount;
            default:
                return new Date(b.date) - new Date(a.date);
        }
    });

    // 3. Pagination
    const totalItems = expenses.length;
    const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);
    const currentPage = Math.max(1, Math.min(pagination.currentPage, totalPages || 1));

    const startIndex = (currentPage - 1) * pagination.itemsPerPage;
    const endIndex = startIndex + pagination.itemsPerPage;
    const paginatedExpenses = expenses.slice(startIndex, endIndex);

    // Update AppState
    AppState.pagination.currentPage = currentPage;
    AppState.pagination.totalPages = totalPages;
    AppState.pagination.totalItems = totalItems;

    return {
        expenses: paginatedExpenses,
        pagination: {
            currentPage,
            totalPages,
            totalItems,
            startIndex,
            endIndex
        }
    };
}

/**
 * Exports all expenses to a JSON file.
 */
export function exportExpenses() {
    const expenses = getExpensesFromStorage();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(expenses, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "expenses_export_" + new Date().toISOString().split('T')[0] + ".json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}
