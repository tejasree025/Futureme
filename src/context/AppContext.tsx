import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type {
  AppState, AppAction, Transaction, SavingsGoal,
  WishlistItem, MoneyBucket, PurchaseWait, AvoidedPurchase, UserSettings,
} from '../types';
import { EMPTY_STATE } from '../data/mockData';

// ============================================
// REDUCER
// ============================================

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'LOAD_DEMO_DATA':
      return action.payload;

    case 'RESET_ALL_DATA':
      return { ...EMPTY_STATE, isOnboarded: false };

    case 'COMPLETE_ONBOARDING':
      return { ...state, isOnboarded: true };

    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t),
      };

    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };

    case 'ADD_GOAL':
      return { ...state, goals: [...state.goals, action.payload] };

    case 'UPDATE_GOAL':
      return { ...state, goals: state.goals.map(g => g.id === action.payload.id ? action.payload : g) };

    case 'DELETE_GOAL':
      return { ...state, goals: state.goals.filter(g => g.id !== action.payload) };

    case 'ADD_WISHLIST':
      return { ...state, wishlist: [action.payload, ...state.wishlist] };

    case 'UPDATE_WISHLIST':
      return { ...state, wishlist: state.wishlist.map(w => w.id === action.payload.id ? action.payload : w) };

    case 'DELETE_WISHLIST':
      return { ...state, wishlist: state.wishlist.filter(w => w.id !== action.payload) };

    case 'ADD_BUCKET':
      return { ...state, buckets: [...state.buckets, action.payload] };

    case 'UPDATE_BUCKET':
      return { ...state, buckets: state.buckets.map(b => b.id === action.payload.id ? action.payload : b) };

    case 'DELETE_BUCKET':
      return { ...state, buckets: state.buckets.filter(b => b.id !== action.payload) };

    case 'ADD_WAITING':
      return { ...state, waitingItems: [action.payload, ...state.waitingItems] };

    case 'UPDATE_WAITING':
      return { ...state, waitingItems: state.waitingItems.map(w => w.id === action.payload.id ? action.payload : w) };

    case 'ADD_AVOIDED':
      return { ...state, avoidedPurchases: [action.payload, ...state.avoidedPurchases] };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    default:
      return state;
  }
}

// ============================================
// CONTEXT
// ============================================

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Convenience helpers
  addTransaction: (t: Transaction) => void;
  updateTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (g: SavingsGoal) => void;
  updateGoal: (g: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  addWishlist: (w: WishlistItem) => void;
  updateWishlist: (w: WishlistItem) => void;
  deleteWishlist: (id: string) => void;
  addBucket: (b: MoneyBucket) => void;
  updateBucket: (b: MoneyBucket) => void;
  deleteBucket: (id: string) => void;
  addWaiting: (w: PurchaseWait) => void;
  updateWaiting: (w: PurchaseWait) => void;
  addAvoided: (a: AvoidedPurchase) => void;
  updateSettings: (s: Partial<UserSettings>) => void;
  completeOnboarding: () => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

// ============================================
// PROVIDER
// ============================================

const LS_KEY = 'futureme_state_v2';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, EMPTY_STATE);

  // Load from localStorage on mount (user-specific key is set by auth layer)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        // Ensure new fields are present (migration from v1)
        if (parsed.isOnboarded === undefined) parsed.isOnboarded = true;
        if (!parsed.settings.budgets) parsed.settings.budgets = {};
        dispatch({ type: 'LOAD_STATE', payload: parsed });
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist to localStorage on state changes
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const addTransaction = (t: Transaction) => dispatch({ type: 'ADD_TRANSACTION', payload: t });
  const updateTransaction = (t: Transaction) => dispatch({ type: 'UPDATE_TRANSACTION', payload: t });
  const deleteTransaction = (id: string) => dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  const addGoal = (g: SavingsGoal) => dispatch({ type: 'ADD_GOAL', payload: g });
  const updateGoal = (g: SavingsGoal) => dispatch({ type: 'UPDATE_GOAL', payload: g });
  const deleteGoal = (id: string) => dispatch({ type: 'DELETE_GOAL', payload: id });
  const addWishlist = (w: WishlistItem) => dispatch({ type: 'ADD_WISHLIST', payload: w });
  const updateWishlist = (w: WishlistItem) => dispatch({ type: 'UPDATE_WISHLIST', payload: w });
  const deleteWishlist = (id: string) => dispatch({ type: 'DELETE_WISHLIST', payload: id });
  const addBucket = (b: MoneyBucket) => dispatch({ type: 'ADD_BUCKET', payload: b });
  const updateBucket = (b: MoneyBucket) => dispatch({ type: 'UPDATE_BUCKET', payload: b });
  const deleteBucket = (id: string) => dispatch({ type: 'DELETE_BUCKET', payload: id });
  const addWaiting = (w: PurchaseWait) => dispatch({ type: 'ADD_WAITING', payload: w });
  const updateWaiting = (w: PurchaseWait) => dispatch({ type: 'UPDATE_WAITING', payload: w });
  const addAvoided = (a: AvoidedPurchase) => dispatch({ type: 'ADD_AVOIDED', payload: a });
  const updateSettings = (s: Partial<UserSettings>) => dispatch({ type: 'UPDATE_SETTINGS', payload: s });
  const completeOnboarding = () => dispatch({ type: 'COMPLETE_ONBOARDING' });
  const resetAllData = () => {
    localStorage.removeItem(LS_KEY);
    dispatch({ type: 'RESET_ALL_DATA' });
  };

  return (
    <AppContext.Provider value={{
      state, dispatch,
      addTransaction, updateTransaction, deleteTransaction,
      addGoal, updateGoal, deleteGoal,
      addWishlist, updateWishlist, deleteWishlist,
      addBucket, updateBucket, deleteBucket,
      addWaiting, updateWaiting,
      addAvoided,
      updateSettings,
      completeOnboarding,
      resetAllData,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// ============================================
// HOOK
// ============================================

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
