import { useState, useEffect } from 'react';
import { Plus, Settings, Wallet, History, LayoutDashboard, Search, Filter } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { format, parseISO } from 'date-fns';

import { Expense, CurrencyCode, AppSettings } from './types';
import { CURRENCIES, DEFAULT_RATES } from './constants';
import { ExpenseForm } from './components/ExpenseForm';
import { Dashboard } from './components/Dashboard';
import { cn, formatCurrency } from './lib/utils';

export default function App() {
  // State
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [homeCurrency, setHomeCurrency] = useState<CurrencyCode>('SGD');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'settings'>('dashboard');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from Local Storage
  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    const savedCurrency = localStorage.getItem('homeCurrency');

    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
    if (savedCurrency) {
      setHomeCurrency(savedCurrency as CurrencyCode);
    }
    setIsLoaded(true);
  }, []);

  // Save to Local Storage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('expenses', JSON.stringify(expenses));
      localStorage.setItem('homeCurrency', homeCurrency);
    }
  }, [expenses, homeCurrency, isLoaded]);

  const handleAddExpense = (newExpenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    
    setExpenses(prev => [newExpense, ...prev]);
    setIsFormOpen(false);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-app-bg flex flex-col md:flex-row font-sans text-app-text">
      
      {/* Mobile Top Header */}
      <header className="md:hidden bg-app-bg border-b border-brand-accent/30 p-5 sticky top-0 z-10 flex justify-between items-center">
        <div className="text-2xl font-serif">Exchange<span className="italic font-bold text-brand-primary">Spend</span></div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="w-10 h-10 bg-brand-primary text-white rounded-full flex items-center justify-center active:scale-95 transition-transform"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {/* Sidebar Navigation */}
      <nav className="hidden md:flex flex-col w-72 h-screen sticky top-0 p-8">
        <div className="text-3xl font-serif mb-12">
          Exchange<span className="italic font-bold text-brand-primary">Spend</span>
        </div>

        <div className="space-y-1 flex-1">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            label="Dashboard" 
          />
          <NavItem 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            label="Activity" 
          />
          <NavItem 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            label="Settings" 
          />
        </div>

        <button 
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center justify-center gap-2 mt-auto"
        >
          <Plus className="w-5 h-5" />
          New Expense
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-5 md:p-10 pb-24 md:pb-10 max-w-6xl">
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-bold italic mb-1">
                {activeTab === 'dashboard' && 'Spending Overview'}
                {activeTab === 'history' && 'Activity Log'}
                {activeTab === 'settings' && 'App Settings'}
              </h2>
              <p className="text-slate-400 text-sm font-medium">
                {activeTab === 'dashboard' && `Tracking your finances for today, ${format(new Date(), 'MMMM d')}.`}
                {activeTab === 'history' && `Browsing ${expenses.length} transaction records.`}
                {activeTab === 'settings' && 'Adjust currency and core preferences.'}
              </p>
            </div>
            
            <div className="flex items-center gap-3 bg-brand-accent px-4 py-2.5 rounded-full border border-brand-primary/10">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Home Base:</span>
              <span className="text-sm font-bold text-brand-primary">{homeCurrency}</span>
            </div>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'dashboard' && <Dashboard expenses={expenses} homeCurrency={homeCurrency} />}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {expenses.length > 0 ? (
                  expenses.map((expense) => (
                    <motion.div 
                      layout
                      key={expense.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card p-6 flex flex-col justify-between group h-full"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{format(parseISO(expense.date), 'MMM dd, yyyy')}</span>
                          <button 
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="font-bold text-app-text text-lg mb-1">{expense.description}</h4>
                        <div className="flex items-center gap-2 mb-6">
                          <span 
                            className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                            style={{ 
                              backgroundColor: (CATEGORY_COLORS[expense.category] || '#ccc') + '15',
                              color: CATEGORY_COLORS[expense.category] 
                            }}
                          >
                            {expense.category}
                          </span>
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-brand-accent/30 flex justify-between items-end">
                        <div className="text-[10px] font-semibold text-slate-400 italic">
                          {expense.currency !== homeCurrency && `${expense.amount} ${expense.currency}`}
                        </div>
                        <div className="font-serif text-xl font-bold text-brand-primary">
                          {formatCurrency(expense.homeAmount, homeCurrency)}
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center glass-card">
                    <h3 className="font-serif italic text-xl text-slate-400">Your log is empty.</h3>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-8">
              <div className="glass-card p-8">
                <h3 className="text-xl font-bold italic mb-6">Currency Settings</h3>
                <div className="space-y-6">
                  <div>
                    <label className="stat-label block">Home Currency</label>
                    <p className="text-xs text-slate-400 mb-4 italic">Primary currency used for summary calculations and charts.</p>
                    <select 
                      value={homeCurrency}
                      onChange={(e) => setHomeCurrency(e.target.value as CurrencyCode)}
                      className="input-field"
                    >
                      {CURRENCIES.map(c => (
                        <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="glass-card p-8">
                <h3 className="text-xl font-bold italic mb-6">Application Info</h3>
                <div className="space-y-4 text-sm font-medium">
                  <div className="flex justify-between pb-3 border-b border-brand-accent/30">
                    <span className="text-slate-400">Software Version</span>
                    <span>1.2.0 (Natural Edition)</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-brand-accent/30">
                    <span className="text-slate-400">Active Records</span>
                    <span>{expenses.length} expenses</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    if(confirm('Format all application data?')) {
                      setExpenses([]);
                    }
                  }}
                  className="mt-8 text-xs font-bold uppercase tracking-widest text-rose-500 hover:text-rose-600 transition-colors"
                >
                  Clear Data Store
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 h-16 bg-brand-primary text-white rounded-3xl shadow-2xl flex items-center justify-around px-8 z-40">
        <button onClick={() => setActiveTab('dashboard')} className={cn("transition-opacity", activeTab === 'dashboard' ? "opacity-100" : "opacity-40")}>
          <LayoutDashboard className="w-5 h-5" />
        </button>
        <button onClick={() => setActiveTab('history')} className={cn("transition-opacity", activeTab === 'history' ? "opacity-100" : "opacity-40")}>
          <History className="w-5 h-5" />
        </button>
        <button onClick={() => setIsFormOpen(true)} className="w-12 h-12 bg-white text-brand-primary rounded-2xl flex items-center justify-center -translate-y-4 shadow-xl">
          <Plus className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('settings')} className={cn("transition-opacity", activeTab === 'settings' ? "opacity-100" : "opacity-40")}>
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-brand-primary/20 backdrop-blur-sm"
            />
            <ExpenseForm 
              homeCurrency={homeCurrency} 
              onSave={handleAddExpense} 
              onCancel={() => setIsFormOpen(false)} 
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center px-6 py-3.5 rounded-2xl transition-all font-bold italic text-lg",
        active 
          ? "bg-brand-accent text-brand-primary" 
          : "text-slate-400 hover:text-app-text"
      )}
    >
      <span className="flex-1 text-left">{label}</span>
      {active && <div className="w-1.5 h-1.5 bg-brand-primary rounded-full" />}
    </button>
  );
}
