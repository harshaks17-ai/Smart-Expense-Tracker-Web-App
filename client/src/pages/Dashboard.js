import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { token, logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netBalance: 0, budgetAnalysis: [], chartData: [], monthlyData: [] });
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [budgetCategory, setBudgetCategory] = useState('Food');
  const [budgetLimit, setBudgetLimit] = useState('');
  const currentMonth = new Date().toISOString().slice(0, 7);
  const formatCurrency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

  const fetchDashboardData = useCallback(async () => {
    try {
      const summaryRes = await fetch('http://localhost:5000/api/dashboard/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const summaryData = await summaryRes.json();
      setSummary(summaryData);

      const transRes = await fetch('http://localhost:5000/api/transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const transData = await transRes.json();
      setTransactions(transData);
    } catch (err) {
      console.error("Error executing data fetch operations from telemetry", err);
    }
  }, [token]);

  useEffect(() => {
    if (!token) navigate('/login');
    else fetchDashboardData();
  }, [token, navigate, fetchDashboardData]);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, amount: Number(amount), type, category, date: new Date() })
      });
      if (res.ok) {
        setTitle(''); setAmount('');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetBudget = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ category: budgetCategory, limit: Number(budgetLimit), month: currentMonth })
      });
      if (res.ok) {
        setBudgetLimit('');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-black tracking-wider text-emerald-400">Smart Expense Tracker</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-300">{user?.name}</span>
          <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg font-bold text-xs transition">Logout</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 lg:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Income</h3>
            <p className="text-3xl font-black text-emerald-600 mt-2">{formatCurrency(summary.totalIncome)}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Expenses</h3>
            <p className="text-3xl font-black text-rose-600 mt-2">{formatCurrency(summary.totalExpense)}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Net Balance</h3>
            <p className={`text-3xl font-black mt-2 ${summary.netBalance >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>{formatCurrency(summary.netBalance)}</p>
          </div>
        </div>

        {summary.budgetAnalysis?.some(b => b.isViolated) && (
          <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-4 rounded-r-xl shadow-sm">
            <h4 className="font-extrabold text-sm uppercase tracking-wider text-amber-800">Budget Alert</h4>
            <p className="text-xs mt-1">One or more spending categories have crossed the monthly budget limit.</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Add Transaction</h2>
              <form onSubmit={handleAddTransaction} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="e.g., Grocery shopping" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount</label>
                  <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="Amount in INR" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm">
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm">
                    <option value="Food">Food</option>
                    <option value="Rent">Rent</option>
                    <option value="Travel">Travel</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Bills">Bills</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold py-2.5 rounded-lg tracking-wider uppercase transition">Save Transaction</button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Set Monthly Budget</h2>
              <form onSubmit={handleSetBudget} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select value={budgetCategory} onChange={(e) => setBudgetCategory(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm">
                    <option value="Food">Food</option>
                    <option value="Rent">Rent</option>
                    <option value="Travel">Travel</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Bills">Bills</option>
                    <option value="Education">Education</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Limit</label>
                  <input type="number" min="1" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="Monthly limit in INR" required />
                </div>
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-lg tracking-wider uppercase transition">Save Budget</button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Budget Summary</h2>
              <div className="space-y-3">
                {summary.budgetAnalysis?.length === 0 ? <p className="text-xs text-slate-400">No budgets added yet.</p> : 
                  summary.budgetAnalysis?.map((b, i) => (
                    <div key={i} className="border p-3 rounded-lg flex justify-between items-center text-sm">
                      <div>
                        <span className="font-bold text-slate-700">{b.category}</span>
                        <div className="text-xs text-slate-400 mt-0.5">Spent: {formatCurrency(b.currentSpent)} / Limit: {formatCurrency(b.limit)}</div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-black rounded ${b.isViolated ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{b.isViolated ? "Over Budget" : "On Track"}</span>
                    </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Category Spending</h2>
                <div className="space-y-4">
                  {summary.chartData?.length === 0 ? <p className="text-xs text-slate-400">Add expenses to see category totals.</p> :
                    summary.chartData?.map((item) => {
                      const max = Math.max(...summary.chartData.map((entry) => entry.value), 1);
                      return (
                        <div key={item.name}>
                          <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                            <span>{item.name}</span>
                            <span>{formatCurrency(item.value)}</span>
                          </div>
                          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.max((item.value / max) * 100, 5)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Monthly Cashflow</h2>
                <div className="space-y-4">
                  {summary.monthlyData?.length === 0 ? <p className="text-xs text-slate-400">Add income and expenses to see monthly cashflow.</p> :
                    summary.monthlyData?.map((item) => {
                      const max = Math.max(...summary.monthlyData.flatMap((entry) => [entry.income, entry.expense]), 1);
                      return (
                        <div key={item.month}>
                          <div className="text-xs font-bold text-slate-500 mb-2">{item.month}</div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="w-14 text-xs text-emerald-700">Income</span>
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-600" style={{ width: `${Math.max((item.income / max) * 100, 5)}%` }} />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-14 text-xs text-rose-700">Expense</span>
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-rose-600" style={{ width: `${Math.max((item.expense / max) * 100, 5)}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Transaction List</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-400 text-xs font-bold uppercase tracking-wider">
                      <th className="pb-2">Title</th>
                      <th className="pb-2">Category</th>
                      <th className="pb-2">Type</th>
                      <th className="pb-2">Value</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {transactions.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-4 text-xs text-slate-400">No transactions yet.</td></tr>
                    ) : transactions.map((t) => (
                      <tr key={t._id} className="text-slate-700">
                        <td className="py-3 font-semibold">{t.title}</td>
                        <td className="py-3"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs">{t.category}</span></td>
                        <td className="py-3 uppercase text-xs font-bold">{t.type}</td>
                        <td className={`py-3 font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-700'}`}>{t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}</td>
                        <td className="py-3 text-right"><button onClick={() => handleDeleteTransaction(t._id)} className="text-rose-600 hover:text-rose-900 font-bold text-xs">Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
