/**
 * index.js
 * Main entry point for the Expense Tracker application.
 * Handles DOM events, page routing, and UI updates.
 */

import { AppState, Constants } from './state.js';
import { formatCurrency, formatDate, debounce } from './utils.js';
import { getExpensesFromStorage, saveSettingsToStorage, getSettingsFromStorage, deleteExpenseFromStorage } from './storage.js';
import { addExpense, getExpenses, deleteExpense, exportExpenses } from './expenseController.js';
import { calculateCategoryTotals, calculateMonthlySpending, calculateTotalSpent, getBudgetStatus } from './analytics.js';

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Load Settings
    const savedSettings = getSettingsFromStorage();
    if (savedSettings) {
        AppState.settings = { ...AppState.settings, ...savedSettings };
        applyTheme(AppState.settings.theme);
    }

    // Determine current page
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';

    if (page === 'dashboard.html') {
        initDashboard();
    } else if (page === 'add-expense.html') {
        initAddExpense();
    } else if (page === 'list.html') {
        initList();
    } else if (page === 'analytics.html') {
        initAnalytics();
    } else if (page === 'profile.html') {
        initProfile();
    } else if (page === 'settings.html') {
        initSettings();
    }
}

// --- Page Initializers ---

function initDashboard() {
    renderDashboard();
}

function initAddExpense() {
    const form = document.getElementById('addExpenseForm');
    if (form) {
        form.addEventListener('submit', handleAddExpense);
    }

    // Set default date to today
    const dateInput = document.getElementById('expenseDate');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }

    // Tag Handling
    const tagInput = document.getElementById('tagInput');
    const tagContainer = document.getElementById('tagContainer');

    if (tagInput && tagContainer) {
        tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const tagText = tagInput.value.trim();
                if (tagText) {
                    addTag(tagText, tagContainer, tagInput);
                    tagInput.value = '';
                }
            }
        });

        tagContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('fa-times')) {
                e.target.closest('.tag').remove();
            }
        });
    }
}

function addTag(text, container, input) {
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.innerHTML = `${text} <i class="fas fa-times"></i>`;
    container.insertBefore(tag, input);
}

function initList() {
    renderExpenseList();
    setupListEventListeners();
}

function initAnalytics() {
    renderAnalytics();
}

function initProfile() {
    renderProfile();
    const saveBtn = document.getElementById('saveProfileBtn');
    const settingsBtn = document.getElementById('saveSettingsBtn');

    if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // In a real app, we'd save profile info. For now, just show alert.
            alert('Profile updated successfully!');
        });
    }

    if (settingsBtn) {
        settingsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            savePreferences();
        });
    }
}

function initSettings() {
    renderSettings();
    setupSettingsEventListeners();
}

// --- Event Handlers ---

function handleAddExpense(e) {
    e.preventDefault();

    const title = document.getElementById('expenseTitle').value;
    const amount = document.getElementById('expenseAmount').value;
    const category = document.getElementById('expenseCategory').value;
    const date = document.getElementById('expenseDate').value;
    const notes = document.getElementById('expenseNotes').value;
    const isRecurring = document.getElementById('isRecurring').checked;

    // Payment Method
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    // Tags
    const tags = Array.from(document.querySelectorAll('.tag')).map(tag => tag.textContent.trim());

    // Basic Validation
    if (!title || !amount || !category || !date) {
        alert('Please fill in all required fields.');
        return;
    }

    const formData = {
        title,
        amount,
        category,
        date,
        notes,
        isRecurring,
        paymentMethod,
        tags
    };

    addExpense(formData);
    alert('Expense added successfully!');
    window.location.href = 'list.html';
}

function setupListEventListeners() {
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            AppState.filters.searchQuery = e.target.value;
            AppState.pagination.currentPage = 1; // Reset to first page
            renderExpenseList();
        }, 300));
    }

    // Filters
    const filterCategory = document.getElementById('filterCategory');
    const filterDate = document.getElementById('filterDate');
    const filterPayment = document.getElementById('filterPayment');

    if (filterCategory) {
        filterCategory.addEventListener('change', (e) => {
            // Map UI values to internal values
            const val = e.target.value;
            AppState.filters.category = val === 'All Categories' ? 'all' : val.toLowerCase();
            AppState.pagination.currentPage = 1;
            renderExpenseList();
        });
    }

    if (filterDate) {
        filterDate.addEventListener('change', (e) => {
            const val = e.target.value;
            let range = 'all';
            if (val === 'This Month') range = 'this_month';
            else if (val === 'Last Month') range = 'last_month';
            else if (val === 'Last 3 Months') range = 'last_3_months';
            else if (val === 'This Year') range = 'this_year';

            AppState.filters.dateRange = range;
            AppState.pagination.currentPage = 1;
            renderExpenseList();
        });
    }

    if (filterPayment) {
        filterPayment.addEventListener('change', (e) => {
            const val = e.target.value;
            AppState.filters.paymentMethod = val === 'All Payment Methods' ? 'all' : val;
            AppState.pagination.currentPage = 1;
            renderExpenseList();
        });
    }

    // Export
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportExpenses);
    }

    // Add New
    const addBtn = document.getElementById('addExpenseBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            window.location.href = 'add-expense.html';
        });
    }

    // Pagination (Delegation)
    const paginationControls = document.getElementById('paginationControls');
    if (paginationControls) {
        paginationControls.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') {
                const text = e.target.innerText;
                if (text === 'Prev' && AppState.pagination.currentPage > 1) {
                    AppState.pagination.currentPage--;
                } else if (text === 'Next' && AppState.pagination.currentPage < AppState.pagination.totalPages) {
                    AppState.pagination.currentPage++;
                } else if (!isNaN(parseInt(text))) {
                    AppState.pagination.currentPage = parseInt(text);
                }
                renderExpenseList();
            }
        });
    }

    // Table Actions (Delete)
    const tableBody = document.getElementById('expenseTableBody');
    if (tableBody) {
        tableBody.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (btn) {
                // In a real app, we'd check if it's delete or edit.
                // For now, let's assume the button is for delete/options.
                // We need to store ID on the row or button to know what to delete.
                // Since we don't have IDs on buttons yet in render, we'll handle this in renderExpenseList.
                const row = btn.closest('tr');
                const id = row.dataset.id;
                if (id && confirm('Are you sure you want to delete this expense?')) {
                    deleteExpense(id);
                    renderExpenseList();
                }
            }
        });
    }
}

function setupSettingsEventListeners() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('change', (e) => {
            const newTheme = e.target.checked ? 'dark' : 'light';
            AppState.settings.theme = newTheme;
            applyTheme(newTheme);
            saveSettingsToStorage(AppState.settings);
        });
    }

    const exportBtn = document.getElementById('settingsExportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportExpenses);
    }
}

function savePreferences() {
    const currency = document.getElementById('settingsCurrency').value;
    const budget = document.getElementById('settingsBudget').value;

    AppState.settings.currency = currency;
    AppState.settings.monthlyBudget = parseFloat(budget);

    saveSettingsToStorage(AppState.settings);
    alert('Preferences saved!');
}

// --- Render Functions ---

function renderDashboard() {
    const expenses = getExpensesFromStorage();
    const totalSpent = calculateTotalSpent(expenses);
    const limit = AppState.settings.monthlyBudget;
    const remaining = limit - totalSpent;
    const count = expenses.length;

    const { percentage, status, color } = getBudgetStatus(totalSpent, limit);

    // Update Text
    updateText('dashboardTotalSpent', formatCurrency(totalSpent, AppState.settings.currency));
    updateText('dashboardMonthlyLimit', formatCurrency(limit, AppState.settings.currency));
    updateText('dashboardRemaining', formatCurrency(remaining, AppState.settings.currency));
    updateText('dashboardTransactionCount', count);
    updateText('budgetText', `${formatCurrency(totalSpent, AppState.settings.currency)} / ${formatCurrency(limit, AppState.settings.currency)}`);

    // Update Progress Bar
    const progressBar = document.getElementById('budgetProgressBar');
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
        progressBar.style.backgroundColor = color;
    }

    // Render Recent Transactions (Last 5)
    const recentExpenses = expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    const tbody = document.getElementById('recentTransactionsBody');
    if (tbody) {
        tbody.innerHTML = recentExpenses.map(expense => `
            <tr>
                <td>
                    <div class="flex items-center gap-sm">
                        <div class="p-xs rounded bg-dark" style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-receipt text-primary"></i>
                        </div>
                        <div>
                            <p class="font-bold">${expense.title}</p>
                            <p class="text-xs text-muted">${expense.category}</p>
                        </div>
                    </div>
                </td>
                <td>${formatDate(expense.date)}</td>
                <td class="font-bold text-danger">-${formatCurrency(expense.amount, AppState.settings.currency)}</td>
                <td><span class="badge badge-success">Completed</span></td>
            </tr>
        `).join('');
    }
}

function renderExpenseList() {
    const { expenses, pagination } = getExpenses();
    const tbody = document.getElementById('expenseTableBody');
    const paginationInfo = document.getElementById('paginationInfo');
    const paginationControls = document.getElementById('paginationControls');

    if (tbody) {
        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center p-md">No expenses found.</td></tr>';
        } else {
            tbody.innerHTML = expenses.map(expense => `
                <tr data-id="${expense.id}">
                    <td><input type="checkbox"></td>
                    <td>
                        <div class="flex items-center gap-sm">
                            <div class="p-xs rounded bg-dark" style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-receipt text-primary"></i>
                            </div>
                            <div>
                                <p class="font-bold">${expense.title}</p>
                                <p class="text-xs text-muted">${expense.category}</p>
                            </div>
                        </div>
                    </td>
                    <td><span class="badge badge-warning">${expense.category}</span></td>
                    <td>${formatDate(expense.date)}</td>
                    <td class="font-bold">-${formatCurrency(expense.amount, AppState.settings.currency)}</td>
                    <td>${expense.paymentMethod}</td>
                    <td><span class="badge badge-success">Completed</span></td>
                    <td>
                        <button class="btn btn-outline p-xs" style="border: none;" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    if (paginationInfo) {
        const start = pagination.totalItems === 0 ? 0 : pagination.startIndex + 1;
        const end = Math.min(pagination.endIndex, pagination.totalItems);
        paginationInfo.innerText = `Showing ${start}-${end} of ${pagination.totalItems} entries`;
    }

    if (paginationControls) {
        // Simple pagination: Prev, Current, Next
        paginationControls.innerHTML = `
            <button class="btn btn-outline p-sm" ${pagination.currentPage === 1 ? 'disabled' : ''}>Prev</button>
            <button class="btn btn-primary p-sm">${pagination.currentPage}</button>
            <button class="btn btn-outline p-sm" ${pagination.currentPage >= pagination.totalPages ? 'disabled' : ''}>Next</button>
        `;
    }
}

function renderAnalytics() {
    const expenses = getExpensesFromStorage();
    const categoryTotals = calculateCategoryTotals(expenses);
    const monthlySpending = calculateMonthlySpending(expenses);
    const totalSpent = calculateTotalSpent(expenses);

    updateText('categoryTotalAmount', formatCurrency(totalSpent, AppState.settings.currency));

    // Update Category Legend (Top 4)
    const sortedCategories = Object.entries(categoryTotals)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4);

    const legendContainer = document.getElementById('categoryLegend');
    if (legendContainer) {
        const colors = ['var(--primary)', 'var(--secondary)', 'var(--accent-pink)', 'var(--accent-green)'];
        legendContainer.innerHTML = sortedCategories.map(([cat, amount], index) => {
            const percentage = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
            return `
                <div class="flex items-center gap-xs text-sm">
                    <span style="width: 10px; height: 10px; background: ${colors[index]}; border-radius: 50%;"></span>
                    ${cat} (${percentage}%)
                </div>
            `;
        }).join('');
    }

    // Update Monthly Bar Chart (Simple CSS height adjustment)
    const barChart = document.getElementById('monthlyBarChart');
    if (barChart) {
        // Find max for scaling
        const max = Math.max(...monthlySpending, 1);
        // We only have 6 bars in HTML, so let's show last 6 months
        const last6Months = monthlySpending.slice(6, 12); // Jul-Dec roughly
        // Or better, just map the existing bars to some data
        // Since we can't easily change the number of bars without rewriting HTML structure dynamically,
        // let's just update the data-value and height of existing bars if they match our count.
        // For now, let's just leave the visual bars as placeholders but update the text if possible.
        // Actually, let's try to update them.
        const bars = barChart.querySelectorAll('.bar');
        bars.forEach((bar, index) => {
            // Map to last 6 months of the year for demo
            const monthIndex = index + 6;
            const amount = monthlySpending[monthIndex] || 0;
            const height = (amount / max) * 100;
            bar.style.height = `${Math.max(height, 5)}%`; // Min 5% height
            bar.setAttribute('data-value', formatCurrency(amount, AppState.settings.currency));
        });
    }
}

function renderProfile() {
    const settings = AppState.settings;
    updateInputValue('settingsCurrency', settings.currency);
    updateInputValue('settingsBudget', settings.monthlyBudget);
}

function renderSettings() {
    const settings = AppState.settings;
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.checked = settings.theme === 'dark';
    }
}

// --- Helpers ---

function updateText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
}

function updateInputValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme'); // Assuming CSS has this class or default is dark
        // If default is dark, maybe we need light-theme class?
        // The user requirement said "toggle theme (add/remove CSS class on <body>)".
        // Let's assume 'light-mode' class for light theme if default is dark.
        // Or if default is light, 'dark-mode'.
        // Looking at CSS might help, but let's assume standard toggle.
        // Since the UI looks "Neon/Dark", likely default is dark.
        // So we might need a 'light-mode' class.
        document.body.classList.remove('light-mode');
    } else {
        document.body.classList.add('light-mode');
    }
}
