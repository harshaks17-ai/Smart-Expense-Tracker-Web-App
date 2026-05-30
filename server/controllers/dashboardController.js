const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

exports.getDashboardSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const budgets = await Budget.find({ user: req.user.id });

    let income = 0, expense = 0;
    const categoryTotals = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    const budgetAnalysis = budgets.map(b => ({
      category: b.category,
      limit: b.limit,
      currentSpent: categoryTotals[b.category] || 0,
      isViolated: (categoryTotals[b.category] || 0) > b.limit
    }));

    const formattedChartData = Object.keys(categoryTotals).map(cat => ({
      name: cat, value: categoryTotals[cat]
    }));

    res.json({
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense,
      budgetAnalysis,
      chartData: formattedChartData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};