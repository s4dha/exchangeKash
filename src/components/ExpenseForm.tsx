import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Calendar, Tag, CreditCard, DollarSign, FileText, TrendingUp } from 'lucide-react';
import { Expense, Category, PaymentMethod, CurrencyCode } from '../types';
import { CATEGORIES, PAYMENT_METHODS, CURRENCIES, DEFAULT_RATES } from '../constants';
import { cn } from '../lib/utils';

interface ExpenseFormProps {
  homeCurrency: CurrencyCode;
  onSave: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ homeCurrency, onSave, onCancel }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Food & Drinks');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [currency, setCurrency] = useState<CurrencyCode>('SGD');
  const [amount, setAmount] = useState('');
  const [exchangeRate, setExchangeRate] = useState(1);
  const [notes, setNotes] = useState('');

  // Update exchange rate when currency or home currency changes
  useEffect(() => {
    if (currency === homeCurrency) {
      setExchangeRate(1);
    } else {
      // In a real app, we'd fetch this. For now, use cross-rate from defaults
      const rateToUSD = DEFAULT_RATES[currency];
      const homeRateToUSD = DEFAULT_RATES[homeCurrency];
      setExchangeRate(rateToUSD / homeRateToUSD);
    }
  }, [currency, homeCurrency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const numAmount = parseFloat(amount);
    onSave({
      date,
      description,
      category,
      paymentMethod,
      currency,
      amount: numAmount,
      exchangeRate,
      homeAmount: numAmount * exchangeRate,
      notes,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-card w-full max-w-md mx-auto overflow-hidden"
    >
      <div className="p-8 border-b border-brand-accent/30 flex justify-between items-center">
        <h2 className="text-xl font-bold italic">Add Expense</h2>
        <button onClick={onCancel} className="p-2 hover:bg-app-bg rounded-xl transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-5">
        <div>
          <label className="stat-label block cursor-default">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Lunch at Cafe"
            className="input-field"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="stat-label block cursor-default">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="stat-label block cursor-default">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="input-field cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1">
            <label className="stat-label block cursor-default">Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="input-field cursor-pointer font-bold text-brand-primary"
            >
              {CURRENCIES.map((curr) => (
                <option key={curr.code} value={curr.code}>{curr.code}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="stat-label block cursor-default">Amount</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="input-field font-serif font-bold text-lg"
              required
            />
          </div>
        </div>

        {currency !== homeCurrency && (
          <div className="bg-input-bg p-4 rounded-2xl border border-brand-accent space-y-2">
            <div className="flex justify-between items-center">
              <label className="stat-label mb-0">Exchange Rate Override</label>
              <TrendingUp className="w-3.5 h-3.5 text-brand-primary/40" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">1 {currency} =</span>
              <input
                type="number"
                step="0.0001"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(parseFloat(e.target.value))}
                className="w-full bg-transparent border-none p-0 text-sm font-bold text-brand-primary focus:ring-0"
              />
              <span className="text-xs text-slate-400 font-medium">{homeCurrency}</span>
            </div>
            <div className="text-[11px] text-slate-400 italic">
              Estimated: <span className="font-bold text-brand-primary">{(parseFloat(amount || '0') * exchangeRate).toFixed(2)} {homeCurrency}</span>
            </div>
          </div>
        )}

        <button type="submit" className="btn-primary w-full shadow-lg shadow-brand-primary/10">
          Save Expense
        </button>
      </form>
    </motion.div>
  );
};
