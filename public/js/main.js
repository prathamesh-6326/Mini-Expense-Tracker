// Initialize global variables for charts
let categoryChart, monthlyChart;

// Load expenses when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadExpenses();
    loadTotal();
    loadCharts();

    // Add event listeners
    document.getElementById('expenseForm').addEventListener('submit', addExpense);
    document.getElementById('categoryFilter').addEventListener('change', filterExpenses);
});

// Function to add a new expense
async function addExpense(e) {
    e.preventDefault();

    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;

    // Validate inputs
    if (!amount || !category) {
        alert('Please fill in both amount and category');
        return;
    }

    if (parseFloat(amount) <= 0) {
        alert('Please enter a positive amount');
        return;
    }

    try {
        const response = await fetch('/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                amount: amount,
                category: category
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Clear form
            document.getElementById('expenseForm').reset();

            // Refresh data
            await loadExpenses();
            await loadTotal();
            await loadCharts();

            // Show success message
            alert('Expense added successfully!');
        } else {
            alert('Error adding expense: ' + (data.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error adding expense: ' + error.message);
    }
}

// Function to load all expenses
async function loadExpenses() {
    try {
        const response = await fetch('/expenses');
        if (!response.ok) {
            throw new Error('Failed to load expenses');
        }
        const expenses = await response.json();
        displayExpenses(expenses);
    } catch (error) {
        console.error('Error loading expenses:', error);
        document.getElementById('expenseTableBody').innerHTML =
            '<tr><td colspan="3" style="text-align: center; color: red;">Error loading expenses</td></tr>';
    }
}

// Function to display expenses in table
function displayExpenses(expenses) {
    const tableBody = document.getElementById('expenseTableBody');
    tableBody.innerHTML = '';

    if (!expenses || expenses.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No expenses found</td></tr>';
        return;
    }

    expenses.forEach(expense => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(expense.date)}</td>
            <td>${expense.category}</td>
            <td>$${parseFloat(expense.amount).toFixed(2)}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Function to load total expense
async function loadTotal() {
    try {
        const response = await fetch('/total');
        if (!response.ok) {
            throw new Error('Failed to load total');
        }
        const data = await response.json();
        document.getElementById('totalExpense').textContent = `$${parseFloat(data.total).toFixed(2)}`;
    } catch (error) {
        console.error('Error loading total:', error);
        document.getElementById('totalExpense').textContent = '$0.00';
    }
}

// Function to filter expenses by category
async function filterExpenses() {
    const category = document.getElementById('categoryFilter').value;

    if (category) {
        try {
            const response = await fetch(`/filter?category=${encodeURIComponent(category)}`);
            if (!response.ok) {
                throw new Error('Failed to filter expenses');
            }
            const expenses = await response.json();
            displayExpenses(expenses);

            // Update total for filtered expenses
            const total = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
            document.getElementById('totalExpense').textContent = `$${total.toFixed(2)} (Filtered)`;
        } catch (error) {
            console.error('Error filtering expenses:', error);
            alert('Error filtering expenses');
        }
    } else {
        // Show all expenses
        await loadExpenses();
        await loadTotal();
    }
}

// Function to load chart data
async function loadCharts() {
    try {
        // Load expenses for category chart
        const expensesResponse = await fetch('/expenses');
        if (!expensesResponse.ok) {
            throw new Error('Failed to load expenses for charts');
        }
        const expenses = await expensesResponse.json();

        // Load monthly data
        const monthlyResponse = await fetch('/monthly');
        if (!monthlyResponse.ok) {
            throw new Error('Failed to load monthly data');
        }
        const monthlyData = await monthlyResponse.json();

        // Create/update charts
        createCategoryChart(expenses);
        createMonthlyChart(monthlyData);
    } catch (error) {
        console.error('Error loading chart data:', error);
    }
}

// Function to create category pie chart
function createCategoryChart(expenses) {
    if (!expenses || expenses.length === 0) {
        return;
    }

    // Group expenses by category
    const categoryTotals = {};
    expenses.forEach(expense => {
        const amount = parseFloat(expense.amount);
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += amount;
    });

    const ctx = document.getElementById('categoryChart').getContext('2d');

    // Destroy existing chart if it exists
    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Expenses by Category'
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Function to create monthly bar chart
function createMonthlyChart(monthlyData) {
    if (!monthlyData || monthlyData.length === 0) {
        return;
    }

    const ctx = document.getElementById('monthlyChart').getContext('2d');

    // Destroy existing chart if it exists
    if (monthlyChart) {
        monthlyChart.destroy();
    }

    const months = monthlyData.map(item => item.month);
    const totals = monthlyData.map(item => item.total);

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Monthly Expenses',
                data: totals,
                backgroundColor: '#36A2EB',
                borderColor: '#2c3e50',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Monthly Expenses'
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Helper function to format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}