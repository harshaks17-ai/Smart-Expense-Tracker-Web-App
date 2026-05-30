const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

const users = [];
const transactions = [];
const budgets = [];
const categories = ['Food', 'Rent', 'Travel', 'Shopping', 'Bills', 'Education', 'Other'];

const createId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
const getJwtSecret = () => process.env.JWT_SECRET || 'dev_only_secret_change_me';
const generateToken = (id) => jwt.sign({ id }, getJwtSecret(), { expiresIn: '30d' });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  token: generateToken(user._id),
});

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, missing session token' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = users.find((item) => item._id === decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token validation failed' });
  }
};

router.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (users.some((user) => user.email === normalizedEmail)) {
    return res.status(400).json({ message: 'User already exists with that email' });
  }

  const user = {
    _id: createId(),
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    createdAt: new Date(),
  };

  users.push(user);
  res.status(201).json(publicUser(user));
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((item) => item.email === String(email || '').toLowerCase().trim());

  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ message: 'Invalid credentials provided' });
  }

  res.json(publicUser(user));
});

router.get('/transactions', protect, (req, res) => {
  const userTransactions = transactions
    .filter((transaction) => transaction.user === req.user._id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(userTransactions);
});

router.post('/transactions', protect, (req, res) => {
  const { title, amount, type, category, date, currency = 'INR', recurring = false } = req.body;
  const numericAmount = Number(amount);

  if (!title || !Number.isFinite(numericAmount) || numericAmount <= 0 || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ message: 'Provide title, positive amount, and a valid type' });
  }

  const transaction = {
    _id: createId(),
    user: req.user._id,
    title: title.trim(),
    amount: numericAmount,
    type,
    category: categories.includes(category) ? category : 'Other',
    currency,
    recurring: Boolean(recurring),
    date: date ? new Date(date) : new Date(),
    createdAt: new Date(),
  };

  transactions.push(transaction);
  res.status(201).json(transaction);
});

router.delete('/transactions/:id', protect, (req, res) => {
  const index = transactions.findIndex((transaction) => transaction._id === req.params.id && transaction.user === req.user._id);

  if (index === -1) {
    return res.status(404).json({ message: 'Transaction not found' });
  }

  transactions.splice(index, 1);
  res.json({ message: 'Transaction deleted successfully' });
});

router.get('/budgets', protect, (req, res) => {
  res.json(budgets.filter((budget) => budget.user === req.user._id));
});

router.post('/budgets', protect, (req, res) => {
  const { category, limit, month } = req.body;
  const numericLimit = Number(limit);

  if (!category || !Number.isFinite(numericLimit) || numericLimit <= 0 || !month) {
    return res.status(400).json({ message: 'Provide category, positive limit, and month' });
  }

  let budget = budgets.find((item) => item.user === req.user._id && item.category === category && item.month === month);

  if (budget) {
    budget.limit = numericLimit;
  } else {
    budget = {
      _id: createId(),
      user: req.user._id,
      category,
      limit: numericLimit,
      month,
      createdAt: new Date(),
    };
    budgets.push(budget);
  }

  res.status(200).json(budget);
});

router.get('/dashboard/summary', protect, (req, res) => {
  const userTransactions = transactions.filter((transaction) => transaction.user === req.user._id);
  const userBudgets = budgets.filter((budget) => budget.user === req.user._id);

  const totals = userTransactions.reduce(
    (acc, transaction) => {
      if (transaction.type === 'income') {
        acc.totalIncome += transaction.amount;
      } else {
        acc.totalExpense += transaction.amount;
        acc.categoryTotals[transaction.category] = (acc.categoryTotals[transaction.category] || 0) + transaction.amount;
      }
      return acc;
    },
    { totalIncome: 0, totalExpense: 0, categoryTotals: {} }
  );

  const monthlyTotals = userTransactions.reduce((acc, transaction) => {
    const month = new Date(transaction.date).toISOString().slice(0, 7);
    acc[month] = acc[month] || { month, income: 0, expense: 0 };
    acc[month][transaction.type] += transaction.amount;
    return acc;
  }, {});

  const budgetAnalysis = userBudgets.map((budget) => {
    const currentSpent = totals.categoryTotals[budget.category] || 0;
    return {
      category: budget.category,
      limit: budget.limit,
      currentSpent,
      isViolated: currentSpent > budget.limit,
    };
  });

  res.json({
    totalIncome: totals.totalIncome,
    totalExpense: totals.totalExpense,
    netBalance: totals.totalIncome - totals.totalExpense,
    budgetAnalysis,
    chartData: Object.entries(totals.categoryTotals).map(([name, value]) => ({ name, value })),
    monthlyData: Object.values(monthlyTotals).sort((a, b) => a.month.localeCompare(b.month)),
  });
});

module.exports = router;
