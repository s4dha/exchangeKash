import { Currency, Category, PaymentMethod, CurrencyCode } from './types';

export const CURRENCIES: Currency[] = [
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
];

export const CATEGORIES: Category[] = [
  'Food & Drinks',
  'Transport',
  'Groceries',
  'Shopping',
  'Accommodation',
  'School / University',
  'Travel',
  'Miscellaneous',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Card',
  'Cash',
  'Mobile Payment',
  'Bank Transfer',
];

export const DEFAULT_RATES: Record<CurrencyCode, number> = {
  SGD: 1,
  AUD: 0.9,
  USD: 1.35,
  EUR: 1.45,
  GBP: 1.7,
  JPY: 0.009,
  KRW: 0.001,
};

export const CATEGORY_COLORS: Record<Category, string> = {
  'Food & Drinks': '#f87171', // Red
  'Transport': '#60a5fa', // Blue
  'Groceries': '#4ade80', // Green
  'Shopping': '#fbbf24', // Yellow
  'Accommodation': '#a78bfa', // Purple
  'School / University': '#f472b6', // Pink
  'Travel': '#2dd4bf', // Teal
  'Miscellaneous': '#94a3b8', // Slate
};
