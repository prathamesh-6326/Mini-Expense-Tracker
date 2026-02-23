// Import the expense model
const Expense = require('../models/expenseModel');
const path = require('path');

// Controller to render the homepage
const renderHomePage = (req, res) => {
    res.sendFile(path.join(__dirname, '../views/index.html'));
};

// Controller to add a new expense
const addExpense = async (req, res) => {
    try {
        console.log('Received body:', req.body); // Debug log
        
        const { amount, category } = req.body;
        
        // Validate input
        if (!amount || !category) {
            console.log('Missing fields:', { amount, category }); // Debug log
            return res.status(400).json({ 
                error: 'Amount and category are required',
                received: req.body 
            });
        }

        // Convert amount to number and validate
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ 
                error: 'Amount must be a positive number' 
            });
        }

        // Create new expense
        const newExpense = await Expense.create({
            amount: parsedAmount,
            category: category.trim()
        });

        console.log('Created expense:', newExpense); // Debug log
        res.status(201).json(newExpense);
    } catch (error) {
        console.error('Error adding expense:', error);
        res.status(500).json({ 
            error: 'Failed to add expense: ' + error.message 
        });
    }
};

// Controller to get all expenses
const getAllExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll();
        res.json(expenses);
    } catch (error) {
        console.error('Error fetching expenses:', error);
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
};

// Controller to filter expenses by category
const filterByCategory = async (req, res) => {
    try {
        const { category } = req.query;
        
        if (!category) {
            return res.status(400).json({ error: 'Category parameter is required' });
        }

        const filteredExpenses = await Expense.findByCategory(category);
        res.json(filteredExpenses);
    } catch (error) {
        console.error('Error filtering expenses:', error);
        res.status(500).json({ error: 'Failed to filter expenses' });
    }
};

// Controller to get total expense amount
const getTotalExpense = async (req, res) => {
    try {
        const total = await Expense.getTotal();
        res.json({ total });
    } catch (error) {
        console.error('Error calculating total:', error);
        res.status(500).json({ error: 'Failed to calculate total' });
    }
};

// Controller to get monthly expense totals
const getMonthlyExpenses = async (req, res) => {
    try {
        const monthlyData = await Expense.getMonthlyTotals();
        res.json(monthlyData);
    } catch (error) {
        console.error('Error fetching monthly data:', error);
        res.status(500).json({ error: 'Failed to fetch monthly data' });
    }
};

module.exports = {
    renderHomePage,
    addExpense,
    getAllExpenses,
    filterByCategory,
    getTotalExpense,
    getMonthlyExpenses
};