// Import required modules
const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// Route to render the homepage
router.get('/', expenseController.renderHomePage);

// Route to add a new expense
router.post('/add', expenseController.addExpense);

// Route to get all expenses
router.get('/expenses', expenseController.getAllExpenses);

// Route to filter expenses by category
router.get('/filter', expenseController.filterByCategory);

// Route to get total expense amount
router.get('/total', expenseController.getTotalExpense);

// Route to get monthly expense totals
router.get('/monthly', expenseController.getMonthlyExpenses);

module.exports = router;