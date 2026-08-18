// ============================================
// CORE TYPES — FutureMe
// ============================================

export type TransactionType = 'expense' | 'income' | 'saving';

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'education'
  | 'health'
  | 'subscriptions'
  | 'utilities'
  | 'travel'
  | 'other';

export type IncomeSource =
  | 'salary'
  | 'freelance'
  | 'business'
  | 'investment'
  | 'gift'
  | 'other';

export type SpendingMood =
  | 'happy'
  | 'normal'
  | 'stressed'
  | 'bored'
  | 'angry'
  | 'celebrating';

export type GoalPriority = 'low' | 'medium' | 'high' | 'critical';

export type WishlistPriority = 'low' | 'medium' | 'high';

export type WaitingStatus = 'waiting' | 'bought' | 'saved';

export type ImpulseRisk = 'low' | 'medium' | 'high';

// ============================================
// TRANSACTION MODELS
// ============================================

export interface Expense {
  id: string;
  type: 'expense';
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string; // ISO date string
  mood?: SpendingMood;
  note?: string;
  bucketId?: string;
  tags?: string[];
  isRecurring?: boolean;
  impulseRisk?: ImpulseRisk;
}

export interface Income {
  id: string;
  type: 'income';
  amount: number;
  source: IncomeSource;
  description: string;
  date: string;
  note?: string;
  isRecurring?: boolean;
}

export interface Saving {
  id: string;
  type: 'saving';
  amount: number;
  goalId?: string;
  description: string;
  date: string;
  note?: string;
}

export type Transaction = Expense | Income | Saving;

// ============================================
// GOALS
// ============================================

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  priority: GoalPriority;
  icon: string;
  color: string;
  description?: string;
  imageUrl?: string;
  isCompleted: boolean;
  createdAt: string;
}

// ============================================
// WISHLIST
// ============================================

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  category: ExpenseCategory;
  priority: WishlistPriority;
  link?: string;
  imageUrl?: string;
  notes?: string;
  createdAt: string;
  savedForItGoalId?: string;
  isBought?: boolean;
}

// ============================================
// MONEY BUCKETS
// ============================================

export interface MoneyBucket {
  id: string;
  name: string;
  icon: string;
  currentAmount: number;
  targetAmount: number;
  color: string;
  description?: string;
  isDefault?: boolean;
}

// ============================================
// PURCHASE WAITING
// ============================================

export interface PurchaseWait {
  id: string;
  name: string;
  price: number;
  category: ExpenseCategory;
  reason: string;
  addedAt: string; // ISO
  waitUntil: string; // ISO
  status: WaitingStatus;
  goalId?: string; // if saved
  link?: string;
}

// ============================================
// AVOIDED PURCHASE
// ============================================

export interface AvoidedPurchase {
  id: string;
  name: string;
  price: number;
  category: ExpenseCategory;
  avoidedAt: string;
  reason?: string;
  movedToGoalId?: string;
}

// ============================================
// MONTHLY BUDGET / SNAPSHOT
// ============================================

export interface MonthlySnapshot {
  id: string;
  month: string; // "2026-08"
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
  topCategory: ExpenseCategory;
  avoidedSpending: number;
}

// ============================================
// USER SETTINGS
// ============================================

export interface UserSettings {
  name: string;
  currency: string;
  currencySymbol: string;
  monthlyIncome: number;
  emergencyReserve: number;
  waitingPeriodThresholds: {
    low: number;    // under this = 24h
    medium: number; // under this = 48h, above = 72h
  };
  savingsGoalPercentage: number; // % of income to save
  theme: 'dark' | 'light';
  budgets: Partial<Record<ExpenseCategory, number>>; // monthly budget per category
}

// ============================================
// ACHIEVEMENT / STREAK
// ============================================

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  isUnlocked: boolean;
}

export interface SavingStreak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  startDate: string;
}

// ============================================
// MONEY DNA
// ============================================

export interface MoneyDNA {
  savingConsistency: number;    // 0-100
  impulseSpending: 'low' | 'medium' | 'high';
  goalDiscipline: 'low' | 'medium' | 'high';
  topCategory: ExpenseCategory;
  smallPurchaseFrequency: 'low' | 'medium' | 'high';
  savingsRate: number;
}

// ============================================
// FORECASTING
// ============================================

export interface ForecastPoint {
  date: string;
  balance: number;
  scenario: 'current' | 'save500' | 'save1000';
}

// ============================================
// PURCHASE DECISION
// ============================================

export interface PurchaseDecision {
  item: string;
  price: number;
  reason: string;
  currentBalance: number;
  goalId?: string;
}

export interface PurchaseDecisionResult {
  canAfford: boolean;
  recommendation: 'comfortable' | 'think' | 'notRecommended';
  safeAvailable: number;
  goalImpact: { goalName: string; daysDelayed: number } | null;
  dailySpendImpact: { before: number; after: number };
  summary: string;
  details: string[];
}

// ============================================
// APP STATE
// ============================================

export interface AppState {
  transactions: Transaction[];
  goals: SavingsGoal[];
  wishlist: WishlistItem[];
  buckets: MoneyBucket[];
  waitingItems: PurchaseWait[];
  avoidedPurchases: AvoidedPurchase[];
  monthlySnapshots: MonthlySnapshot[];
  settings: UserSettings;
  streak: SavingStreak;
  achievements: Achievement[];
  isOnboarded: boolean;
}

export type AppAction =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_GOAL'; payload: SavingsGoal }
  | { type: 'UPDATE_GOAL'; payload: SavingsGoal }
  | { type: 'DELETE_GOAL'; payload: string }
  | { type: 'ADD_WISHLIST'; payload: WishlistItem }
  | { type: 'UPDATE_WISHLIST'; payload: WishlistItem }
  | { type: 'DELETE_WISHLIST'; payload: string }
  | { type: 'ADD_BUCKET'; payload: MoneyBucket }
  | { type: 'UPDATE_BUCKET'; payload: MoneyBucket }
  | { type: 'DELETE_BUCKET'; payload: string }
  | { type: 'ADD_WAITING'; payload: PurchaseWait }
  | { type: 'UPDATE_WAITING'; payload: PurchaseWait }
  | { type: 'ADD_AVOIDED'; payload: AvoidedPurchase }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserSettings> }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'LOAD_DEMO_DATA'; payload: AppState }
  | { type: 'RESET_ALL_DATA' }
  | { type: 'LOAD_STATE'; payload: AppState };
