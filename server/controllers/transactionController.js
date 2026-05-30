const Transaction = require('../models/Transaction');

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, date } = req.body;
    if (!title || !amount || !type) return res.status(400).json({ message: 'Missing structural parameters' });
    
    const transaction = await Transaction.create({
      user: req.user.id, title, amount, type, category, date
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction target item not found' });
    if (transaction.user.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized asset manipulation' });

    await transaction.deleteOne();
    res.json({ message: 'Transaction record purged successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};