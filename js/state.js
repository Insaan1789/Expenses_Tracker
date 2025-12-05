/**
 * state.js
 * Handles application state and constants.
 */

/**
 * @typedef {Object} AppState
 * @property {Array} expenses - List of all expense objects
 * @property {Object} filters - Current active filters
 * @property {string} filters.search - Search query
 * @property {string} filters.category - Selected category
 * @property {string} filters.date - Selected date range
 * @property {string} filters.paymentMethod - Selected payment method
 * @property {Object} sort - Current sort configuration
 * @property {string} sort.by - Field to sort by (date, amount)
 * @property {string} sort.direction - Sort direction (asc, desc)
 * @property {Object} pagination - Pagination state
 * @property {number} pagination.currentPage - Current page number
 * @property {number} pagination.itemsPerPage - Items per page
 * @property {Object} settings - User settings
 * @property {string} settings.currency - Currency code (USD, EUR, etc.)
 * @property {number} settings.monthlyBudget - Monthly budget limit
 * @property {boolean} settings.darkMode - Dark mode enabled
 * @property {boolean} settings.emailAlerts - Email notifications enabled
 * @property {boolean} settings.budgetWarnings - Budget warning notifications enabled
 */

export const AppState = {
    expenses: [],
    filters: {
        search: '',
        category: 'All Categories',
        date: 'This Month',
        paymentMethod: 'All Payment Methods'
    },
    sort: {
        by: 'date',
        direction: 'desc'
    },
    pagination: {
        currentPage: 1,
        itemsPerPage: 10
    },
    settings: {
        currency: 'USD',
        monthlyBudget: 2000,
        darkMode: true,
        emailAlerts: true,
        budgetWarnings: true
    }
};

export const Constants = {
    CATEGORIES: [
        'Food',
        'Transport',
        'Utilities',
        'Entertainment',
        'Shopping',
        'Health',
        'Bills',
        'Others'
    ],
    PAYMENT_METHODS: [
        'Credit Card',
        'Cash',
        'PayPal',
        'Bank Transfer'
    ],
    DATE_RANGES: {
        THIS_MONTH: 'This Month',
        LAST_MONTH: 'Last Month',
        LAST_3_MONTHS: 'Last 3 Months',
        THIS_YEAR: 'This Year'
    },
    STORAGE_KEYS: {
        EXPENSES: 'neonspend_expenses',
        SETTINGS: 'neonspend_settings'
    }
};

// Prevent modification of Constants
Object.freeze(Constants);
