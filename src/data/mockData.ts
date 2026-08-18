import type {
  AppState,
  UserSettings,
  SavingStreak,
  Expense,
  Income,
  Saving,
  SavingsGoal,
  WishlistItem,
  MoneyBucket,
  AvoidedPurchase,
} from '../types';

// ============================================
// DEFAULT SETTINGS (neutral — user fills in real values via onboarding)
// ============================================
const DEFAULT_SETTINGS: UserSettings = {
  name: '',
  currency: 'INR',
  currencySymbol: '₹',
  monthlyIncome: 0,         // user enters during onboarding
  emergencyReserve: 0,      // user enters during onboarding
  waitingPeriodThresholds: {
    low: 1000,
    medium: 5000,
  },
  savingsGoalPercentage: 20,
  theme: 'dark',
  budgets: {},
};

const DEFAULT_STREAK: SavingStreak = {
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  startDate: '',
};

// ============================================
// EMPTY STATE — what every new user starts with
// NO fake transactions, goals, balances, or savings
// ============================================
export const EMPTY_STATE: AppState = {
  transactions: [],
  goals: [],
  wishlist: [],
  buckets: [],
  waitingItems: [],
  avoidedPurchases: [],
  monthlySnapshots: [],
  settings: DEFAULT_SETTINGS,
  streak: DEFAULT_STREAK,
  achievements: [],
  isOnboarded: false,
};

// ============================================
// DEMO DATA — only loadable from Settings
// Clearly labeled. Never loaded automatically.
// ============================================

const daysAgo = (n: number) => {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
};
const monthsFromNow = (n: number) => {
  const d = new Date(); d.setMonth(d.getMonth() + n);
  return d.toISOString().split('T')[0];
};
const id = (p: string, n: number) => `${p}-${n}`;

const demoExpenses: Expense[] = [
  { id: id('exp', 1), type: 'expense', amount: 380, category: 'food', description: 'Lunch at cafe', date: daysAgo(0), mood: 'normal' },
  { id: id('exp', 2), type: 'expense', amount: 199, category: 'subscriptions', description: 'Spotify Premium', date: daysAgo(1), mood: 'happy', isRecurring: true },
  { id: id('exp', 3), type: 'expense', amount: 1200, category: 'shopping', description: 'New shoes', date: daysAgo(2), mood: 'happy' },
  { id: id('exp', 4), type: 'expense', amount: 250, category: 'food', description: 'Groceries', date: daysAgo(2), mood: 'normal' },
  { id: id('exp', 5), type: 'expense', amount: 499, category: 'subscriptions', description: 'Netflix', date: daysAgo(3), mood: 'happy', isRecurring: true },
  { id: id('exp', 6), type: 'expense', amount: 150, category: 'transport', description: 'Auto rickshaw', date: daysAgo(3), mood: 'normal' },
  { id: id('exp', 7), type: 'expense', amount: 3500, category: 'education', description: 'Udemy course', date: daysAgo(5), mood: 'happy' },
  { id: id('exp', 8), type: 'expense', amount: 680, category: 'food', description: 'Dinner with friends', date: daysAgo(6), mood: 'celebrating' },
  { id: id('exp', 9), type: 'expense', amount: 120, category: 'transport', description: 'Metro card top-up', date: daysAgo(7), mood: 'normal' },
  { id: id('exp', 10), type: 'expense', amount: 450, category: 'health', description: 'Pharmacy', date: daysAgo(8), mood: 'stressed' },
  { id: id('exp', 11), type: 'expense', amount: 2100, category: 'shopping', description: 'T-shirts', date: daysAgo(10), mood: 'happy' },
  { id: id('exp', 12), type: 'expense', amount: 80, category: 'food', description: 'Coffee', date: daysAgo(11), mood: 'normal' },
  { id: id('exp', 13), type: 'expense', amount: 350, category: 'entertainment', description: 'Movie tickets', date: daysAgo(12), mood: 'celebrating' },
  { id: id('exp', 14), type: 'expense', amount: 600, category: 'food', description: 'Zomato delivery', date: daysAgo(14), mood: 'bored' },
  { id: id('exp', 15), type: 'expense', amount: 170, category: 'food', description: 'Swiggy breakfast', date: daysAgo(15), mood: 'stressed' },
  { id: id('exp', 16), type: 'expense', amount: 180, category: 'food', description: 'Swiggy lunch', date: daysAgo(16), mood: 'bored' },
  { id: id('exp', 17), type: 'expense', amount: 95, category: 'food', description: 'Tea & snacks', date: daysAgo(18), mood: 'normal' },
  { id: id('exp', 18), type: 'expense', amount: 1500, category: 'utilities', description: 'Electricity bill', date: daysAgo(20), mood: 'normal', isRecurring: true },
];

const demoIncome: Income[] = [
  { id: id('inc', 1), type: 'income', amount: 50000, source: 'salary', description: 'Monthly salary', date: daysAgo(0), isRecurring: true },
  { id: id('inc', 2), type: 'income', amount: 8500, source: 'freelance', description: 'Web design project', date: daysAgo(15) },
];

const demoSavings: Saving[] = [
  { id: id('sav', 1), type: 'saving', amount: 10000, goalId: 'goal-1', description: 'MacBook fund', date: daysAgo(1) },
  { id: id('sav', 2), type: 'saving', amount: 3000, goalId: 'goal-2', description: 'Goa trip fund', date: daysAgo(8) },
  { id: id('sav', 3), type: 'saving', amount: 5000, goalId: 'goal-3', description: 'Emergency reserve', date: daysAgo(15) },
];

const demoGoals: SavingsGoal[] = [
  { id: 'goal-1', name: 'MacBook Pro', targetAmount: 150000, currentAmount: 10000, targetDate: monthsFromNow(8), priority: 'high', icon: '💻', color: '#a78bfa', isCompleted: false, createdAt: daysAgo(30) },
  { id: 'goal-2', name: 'Goa Trip', targetAmount: 25000, currentAmount: 3000, targetDate: monthsFromNow(3), priority: 'medium', icon: '🏖️', color: '#34d399', isCompleted: false, createdAt: daysAgo(20) },
  { id: 'goal-3', name: 'Emergency Fund', targetAmount: 50000, currentAmount: 5000, targetDate: monthsFromNow(6), priority: 'critical', icon: '🛡️', color: '#60a5fa', isCompleted: false, createdAt: daysAgo(45) },
];

const demoWishlist: WishlistItem[] = [
  { id: 'wish-1', name: 'Sony WH-1000XM5 Headphones', price: 29000, category: 'entertainment', priority: 'high', createdAt: daysAgo(5), notes: 'For focused work sessions' },
  { id: 'wish-2', name: 'Standing Desk', price: 18000, category: 'other', priority: 'medium', createdAt: daysAgo(10) },
];

const demoBuckets: MoneyBucket[] = [
  { id: 'bucket-1', name: 'Daily Needs', icon: '🛒', currentAmount: 8000, targetAmount: 12000, color: '#34d399' },
  { id: 'bucket-2', name: 'Savings', icon: '💰', currentAmount: 18000, targetAmount: 50000, color: '#a78bfa' },
  { id: 'bucket-3', name: 'Wants', icon: '🎯', currentAmount: 3500, targetAmount: 10000, color: '#f472b6' },
];

const demoAvoided: AvoidedPurchase[] = [
  { id: 'avoid-1', name: 'Gaming Chair', price: 15000, category: 'shopping', avoidedAt: daysAgo(7), reason: 'Not worth it right now' },
  { id: 'avoid-2', name: 'Smartwatch', price: 8000, category: 'shopping', avoidedAt: daysAgo(14) },
];

const DEMO_SETTINGS: UserSettings = {
  name: 'Demo User',
  currency: 'INR',
  currencySymbol: '₹',
  monthlyIncome: 50000,
  emergencyReserve: 15000,
  waitingPeriodThresholds: { low: 1000, medium: 5000 },
  savingsGoalPercentage: 25,
  theme: 'dark',
  budgets: {
    food: 8000,
    transport: 3000,
    shopping: 5000,
    entertainment: 2000,
    subscriptions: 1500,
    utilities: 2500,
  },
};

const DEMO_STREAK: SavingStreak = {
  currentStreak: 7,
  longestStreak: 14,
  lastActiveDate: daysAgo(0),
  startDate: daysAgo(7),
};

export const DEMO_STATE: AppState = {
  transactions: [...demoExpenses, ...demoIncome, ...demoSavings],
  goals: demoGoals,
  wishlist: demoWishlist,
  buckets: demoBuckets,
  waitingItems: [],
  avoidedPurchases: demoAvoided,
  monthlySnapshots: [],
  settings: DEMO_SETTINGS,
  streak: DEMO_STREAK,
  achievements: [],
  isOnboarded: true,
};

// Legacy alias for any imports still using INITIAL_STATE
export const INITIAL_STATE = EMPTY_STATE;
