import React from 'react';
import { format, isToday, isThisWeek, isThisMonth, parseISO } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingDown, TrendingUp, Calendar, CreditCard, DollarSign } from 'lucide-react';
import { Expense, CurrencyCode, Category } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface DashboardProps {
  expenses: Expense[];
  homeCurrency: CurrencyCode;
}

export const Dashboard: React.FC<DashboardProps> = ({ expenses, homeCurrency }) => {
  const now = new Date();

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.homeAmount, 0);
  
  const spentToday = expenses
    .filter(e => isToday(parseISO(e.date)))
    .reduce((acc, curr) => acc + curr.homeAmount, 0);

  const spentThisWeek = expenses
    .filter(e => isThisWeek(parseISO(e.date), { weekStartsOn: 1 }))
    .reduce((acc, curr) => acc + curr.homeAmount, 0);

  const spentThisMonth = expenses
    .filter(e => isThisMonth(parseISO(e.date)))
    .reduce((acc, curr) => acc + curr.homeAmount, 0);

  const categoryData = Object.entries(
    expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.homeAmount;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Spent" amount={totalSpent} currency={homeCurrency} />
        <StatCard title="Today" amount={spentToday} currency={homeCurrency} />
        <StatCard title="This Week" amount={spentThisWeek} currency={homeCurrency} />
        <StatCard title="This Month" amount={spentThisMonth} currency={homeCurrency} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown */}
        <div className="lg:col-span-1 glass-card p-8">
          <h3 className="text-lg font-bold italic mb-6">Category Breakdown</h3>
          <div className="h-48 mb-8">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name as Category] || '#ccc'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value, homeCurrency)}
                    contentStyle={{ borderRadius: '16px', border: '1px solid #E2DACD', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', fontFamily: 'Inter' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No spending data yet
              </div>
            )}
          </div>
          <div className="space-y-2">
            {categoryData.sort((a, b) => b.value - a.value).slice(0, 5).map((item) => (
              <div key={item.name} className="flex justify-between items-center bg-input-bg border border-brand-accent p-3 rounded-2xl">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[item.name as Category] }} />
                  <span className="text-xs font-semibold text-slate-600">{item.name}</span>
                </div>
                <span className="font-serif text-sm font-bold text-app-text">{formatCurrency(item.value, homeCurrency)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="p-8 border-b border-brand-accent/30 flex justify-between items-center">
            <h3 className="text-lg font-bold italic">Recent Activity</h3>
            <span className="btn-secondary">History</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] bg-input-bg/50">
                  <th className="py-4 px-8">Date</th>
                  <th className="py-4 px-4">Description</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-8 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-accent/20">
                {expenses.length > 0 ? (
                  expenses.slice(0, 5).map((expense) => (
                    <motion.tr 
                      key={expense.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group hover:bg-input-bg/70 transition-colors"
                    >
                      <td className="py-5 px-8 text-xs font-medium text-slate-400 whitespace-nowrap">
                        {format(parseISO(expense.date), 'MMM d')}
                      </td>
                      <td className="py-5 px-4">
                        <div className="text-sm font-semibold text-app-text">{expense.description}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{expense.paymentMethod}</div>
                      </td>
                      <td className="py-5 px-4">
                        <span 
                          className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                          style={{ 
                            backgroundColor: (CATEGORY_COLORS[expense.category] || '#ccc') + '15',
                            color: CATEGORY_COLORS[expense.category] 
                          }}
                        >
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-5 px-8 text-right">
                        <div className="text-sm font-serif font-bold text-brand-primary">
                          {formatCurrency(expense.homeAmount, homeCurrency)}
                        </div>
                        {expense.currency !== homeCurrency && (
                          <div className="text-[10px] text-slate-400 font-medium">
                            {expense.amount} {expense.currency}
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-20 text-center text-slate-400 text-sm italic">
                      No expenses recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  amount: number;
  currency: string;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, amount, currency, className }) => (
  <motion.div 
    whileHover={{ y: -2 }}
    className={cn("p-6 rounded-[24px] bg-white border border-brand-accent/50 shadow-[0_4px_12px_rgba(0,0,0,0.03)] transition-all", className)}
  >
    <div className="stat-label">{title}</div>
    <div className="stat-value">{formatCurrency(amount, currency)}</div>
  </motion.div>
);
