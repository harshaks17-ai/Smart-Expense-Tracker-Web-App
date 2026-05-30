const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const useMemoryDb = process.env.USE_MEMORY_DB === 'true';

if (!useMemoryDb) {
  connectDB();
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: useMemoryDb ? 'memory' : 'mongodb',
    app: 'Smart Expense Tracker API',
  });
});

if (useMemoryDb) {
  app.use('/api', require('./routes/memoryRoutes'));
} else {
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/transactions', require('./routes/transactionRoutes'));
  app.use('/api/budgets', require('./routes/budgetRoutes'));
  app.use('/api/dashboard', require('./routes/dashboardRoutes'));
}

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Smart Expense Tracker API running on http://localhost:${PORT}`);
});
