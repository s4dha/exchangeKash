export type CurrencyCode = 'AUD' | 'SGD' | 'USD' | 'EUR' | 'GBP' | 'JPY' | 'KRW';

export interface Currency {
  code: CurrencyCode;
  name: string;
  symbol: string;
}

export type Category = 
  | 'Food & Drinks'
  | 'Transport'
  | 'Groceries'
  | 'Shopping'
  | 'Accommodation'
  | 'School / University'
  | 'Travel'
  | 'Miscellaneous';

export type PaymentMethod = 'Cash' | 'Card' | 'Mobile Payment' | 'Bank Transfer';

export interface Expense {
  id: string;
  date: string; // ISO string
  description: string;
  category: Category;
  paymentMethod: PaymentMethod;
  currency: CurrencyCode;
  amount: number;
  exchangeRate: number; // Rate at time of entry (1 currency = X homeCurrency)
  homeAmount: number; // Calculated amount in home currency
  notes?: string;
  createdAt: string;
}

export interface AppSettings {
  homeCurrency: CurrencyCode;
  exchangeRates: Record<CurrencyCode, number>;
}
