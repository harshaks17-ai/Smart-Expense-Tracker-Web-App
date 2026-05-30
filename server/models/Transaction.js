const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: [true, 'Please add a title'], trim: true },
  amount: { type: Number, required: [true, 'Please add a positive amount'] },
  type: { type: String, enum: ['income', 'expense'], required: [true, 'Specify type (income/expense)'] },
  category: { type: String, required: [true, 'Category specification is required'], default: 'Other' },
  date: { type: Date, required: [true, 'Please select a baseline transaction date'], default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);