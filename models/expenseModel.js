// Import required modules
const fs = require('fs').promises;
const path = require('path');

// Path to the JSON file where expenses are stored
const dataFilePath = path.join(__dirname, '../data/expenses.json');

// Ensure data directory exists
const ensureDataDirectory = async () => {
    const dataDir = path.dirname(dataFilePath);
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir, { recursive: true });
    }
};

// Helper function to read expenses from file
const readExpensesFromFile = async () => {
    try {
        await ensureDataDirectory();
        const data = await fs.readFile(dataFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or is empty, return empty array
        if (error.code === 'ENOENT') {
            return [];
        }
        console.error('Error reading expenses file:', error);
        return [];
    }
};

// Helper function to write expenses to file
const writeExpensesToFile = async (expenses) => {
    await ensureDataDirectory();
    await fs.writeFile(dataFilePath, JSON.stringify(expenses, null, 2));
};

// Expense model with CRUD operations
const Expense = {
    // Create a new expense
    create: async (expenseData) => {
        try {
            const expenses = await readExpensesFromFile();

            // Create new expense object with auto-generated id and date
            const newExpense = {
                id: Date.now().toString(), // Simple unique ID using timestamp
                amount: expenseData.amount,
                category: expenseData.category,
                date: new Date().toISOString().split('T')[0] // Current date in YYYY-MM-DD format
            };

            expenses.push(newExpense);
            await writeExpensesToFile(expenses);
            return newExpense;
        } catch (error) {
            console.error('Error creating expense:', error);
            throw error;
        }
    },

    // Find all expenses
    findAll: async () => {
        try {
            return await readExpensesFromFile();
        } catch (error) {
            console.error('Error finding expenses:', error);
            return [];
        }
    },

    // Find expenses by category
    findByCategory: async (category) => {
        try {
            const expenses = await readExpensesFromFile();
            return expenses.filter(expense =>
                expense.category.toLowerCase() === category.toLowerCase()
            );
        } catch (error) {
            console.error('Error finding expenses by category:', error);
            return [];
        }
    },

    // Calculate total of all expenses
    getTotal: async () => {
        try {
            const expenses = await readExpensesFromFile();
            return expenses.reduce((sum, expense) => sum + expense.amount, 0);
        } catch (error) {
            console.error('Error calculating total:', error);
            return 0;
        }
    },

    // Get monthly expense totals
    getMonthlyTotals: async () => {
        try {
            const expenses = await readExpensesFromFile();
            const monthlyTotals = {};

            expenses.forEach(expense => {
                const month = expense.date.substring(0, 7); // Get YYYY-MM format
                if (!monthlyTotals[month]) {
                    monthlyTotals[month] = 0;
                }
                monthlyTotals[month] += expense.amount;
            });

            // Convert to array format for easier charting
            return Object.entries(monthlyTotals).map(([month, total]) => ({
                month,
                total
            })).sort((a, b) => a.month.localeCompare(b.month));
        } catch (error) {
            console.error('Error getting monthly totals:', error);
            return [];
        }
    }
};

module.exports = Expense;