const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: [true, 'Please define a budget category line'] },
  limit: { type: Number, required: [true, 'Define a maximum allocation limit amount'] },
  month: { type: String, required: true } // Stored in YYYY-MM format
}, { timestamps: true });

module.exports = mongoose.model('Budget', BudgetSchema);