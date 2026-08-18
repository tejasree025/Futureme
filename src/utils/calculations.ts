import type {
  Transaction,
  Expense,
  Income,
  Saving,
  SavingsGoal,
  UserSettings,
  PurchaseDecisionResult,
  PurchaseDecision,
} from '../types';

// ============================================
// FORMATTERS
// ============================================

export const formatCurrency = (amount: number, symbol = '₹'): string => {
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}k`;
  }
  return `${symbol}${amount.toLocaleString('en-IN')}`;
};

export const formatCurrencyFull = (amount: number, symbol = '₹'): string => {
  return `${symbol}${amount.toLocaleString('en-IN')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateShort = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const formatMonth = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

export const formatPercent = (value: number, decimals = 0): string => {
  return `${value.toFixed(decimals)}%`;
};

export const getGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getDayOfWeek = (): string => {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long' });
};

export const getFullDate = (): string => {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// ============================================
// TRANSACTION HELPERS
// ============================================

export const isThisMonth = (dateStr: string): boolean => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

export const isLastMonth = (dateStr: string): boolean => {
  const d = new Date(dateStr);
  const now = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() - 1);
  return d.getMonth() === last.getMonth() && d.getFullYear() === last.getFullYear();
};

export const getExpenses = (transactions: Transaction[]): Expense[] =>
  transactions.filter((t): t is Expense => t.type === 'expense');

export const getIncomes = (transactions: Transaction[]): Income[] =>
  transactions.filter((t): t is Income => t.type === 'income');

export const getSavings = (transactions: Transaction[]): Saving[] =>
  transactions.filter((t): t is Saving => t.type === 'saving');

export const sumTransactions = (transactions: Transaction[]): number =>
  transactions.reduce((sum, t) => sum + t.amount, 0);

// ============================================
// BALANCE CALCULATION
// ============================================

export const calculateCurrentBalance = (
  transactions: Transaction[],
  settings: UserSettings
): number => {
  let balance = 0;
  for (const t of transactions) {
    if (t.type === 'income') balance += t.amount;
    else if (t.type === 'expense') balance -= t.amount;
    // savings are tracked separately (not subtracted from main balance here)
  }
  // Ensure we show a realistic number — floor at a minimum
  return Math.max(balance, settings.emergencyReserve);
};

export const getRawBalance = (transactions: Transaction[]): number => {
  let balance = 0;
  for (const t of transactions) {
    if (t.type === 'income') balance += t.amount;
    else if (t.type === 'expense') balance -= t.amount;
  }
  return balance;
};

// ============================================
// MONTHLY CALCULATIONS
// ============================================

export const getMonthlyExpenses = (transactions: Transaction[]): number =>
  sumTransactions(getExpenses(transactions).filter(t => isThisMonth(t.date)));

export const getMonthlyIncome = (transactions: Transaction[]): number =>
  sumTransactions(getIncomes(transactions).filter(t => isThisMonth(t.date)));

export const getMonthlySavings = (transactions: Transaction[]): number =>
  sumTransactions(getSavings(transactions).filter(t => isThisMonth(t.date)));

export const getLastMonthExpenses = (transactions: Transaction[]): number =>
  sumTransactions(getExpenses(transactions).filter(t => isLastMonth(t.date)));

export const getSavingsRate = (transactions: Transaction[]): number => {
  const income = getMonthlyIncome(transactions);
  const savings = getMonthlySavings(transactions);
  if (income === 0) return 0;
  return (savings / income) * 100;
};

// ============================================
// SAFE TO SPEND ALGORITHM
// ============================================

export interface SafeToSpendBreakdown {
  currentBalance: number;
  reservedForGoals: number;
  emergencyReserve: number;
  plannedExpenses: number;
  safePool: number;
  remainingDays: number;
  safePerDay: number;
}

export const calculateSafeToSpend = (
  transactions: Transaction[],
  goals: SavingsGoal[],
  settings: UserSettings
): SafeToSpendBreakdown => {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(daysInMonth - now.getDate() + 1, 1);

  // Current balance (income - expenses this and prev months)
  const currentBalance = getRawBalance(transactions);

  // Goal contributions needed this month
  const reservedForGoals = goals.reduce((sum, g) => {
    if (g.isCompleted) return sum;
    const daysToGoal = Math.max(
      (new Date(g.targetDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      1
    );
    const monthsToGoal = Math.max(daysToGoal / 30, 1);
    const remaining = g.targetAmount - g.currentAmount;
    const monthlyNeeded = remaining / monthsToGoal;
    return sum + monthlyNeeded;
  }, 0);

  const emergencyReserve = settings.emergencyReserve;

  // Already spent this month
  const spentThisMonth = getMonthlyExpenses(transactions);

  // Upcoming estimated expenses (half of typical monthly spend, not yet incurred)
  const avgMonthlyExpense = getAverageMonthlyExpense(transactions);
  const expectedRemainingExpenses = Math.max(
    (avgMonthlyExpense - spentThisMonth) * (remainingDays / daysInMonth),
    0
  );

  const safePool = Math.max(
    currentBalance - reservedForGoals - emergencyReserve - expectedRemainingExpenses,
    0
  );

  const safePerDay = Math.floor(safePool / remainingDays);

  return {
    currentBalance,
    reservedForGoals: Math.round(reservedForGoals),
    emergencyReserve,
    plannedExpenses: Math.round(expectedRemainingExpenses),
    safePool: Math.round(safePool),
    remainingDays,
    safePerDay,
  };
};

// ============================================
// AVERAGE CALCULATIONS
// ============================================

export const getAverageMonthlyExpense = (transactions: Transaction[]): number => {
  const expenses = getExpenses(transactions);
  if (!expenses.length) return 0;

  // Group by month
  const byMonth: Record<string, number> = {};
  for (const e of expenses) {
    const key = e.date.slice(0, 7);
    byMonth[key] = (byMonth[key] || 0) + e.amount;
  }
  const months = Object.values(byMonth);
  return months.reduce((a, b) => a + b, 0) / months.length;
};

export const getAverageDailyExpense = (transactions: Transaction[]): number => {
  return Math.round(getAverageMonthlyExpense(transactions) / 30);
};


// ============================================
// GOAL CALCULATIONS
// ============================================

export interface GoalStats {
  percentComplete: number;
  remaining: number;
  requiredWeekly: number;
  requiredMonthly: number;
  estimatedCompletionDate: Date | null;
  isOnTrack: boolean;
  daysToGoal: number;
}

export const calculateGoalStats = (goal: SavingsGoal, transactions: Transaction[]): GoalStats => {
  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
  const percentComplete = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);

  const now = new Date();
  const targetDate = new Date(goal.targetDate);
  const daysToGoal = Math.max(
    (targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    1
  );
  const weeksToGoal = daysToGoal / 7;
  const monthsToGoal = daysToGoal / 30;

  const requiredWeekly = remaining / weeksToGoal;
  const requiredMonthly = remaining / monthsToGoal;

  // Get average weekly savings for this goal
  const goalSavings = getSavings(transactions).filter(s => s.goalId === goal.id);
  const totalGoalSaved = sumTransactions(goalSavings);

  // weeks since first saving
  const firstSaving = goalSavings.length
    ? new Date(goalSavings[goalSavings.length - 1].date)
    : now;
  const weeksSinceSaving = Math.max(
    (now.getTime() - firstSaving.getTime()) / (1000 * 60 * 60 * 24 * 7),
    1
  );
  const avgWeeklySaving = totalGoalSaved / weeksSinceSaving;

  let estimatedCompletionDate: Date | null = null;
  if (avgWeeklySaving > 0 && remaining > 0) {
    const weeksNeeded = remaining / avgWeeklySaving;
    estimatedCompletionDate = new Date(now.getTime() + weeksNeeded * 7 * 24 * 60 * 60 * 1000);
  }

  const isOnTrack = estimatedCompletionDate
    ? estimatedCompletionDate <= targetDate
    : false;

  return {
    percentComplete,
    remaining,
    requiredWeekly,
    requiredMonthly,
    estimatedCompletionDate,
    isOnTrack,
    daysToGoal,
  };
};

// ============================================
// PURCHASE DECISION
// ============================================

export const evaluatePurchase = (
  decision: PurchaseDecision,
  transactions: Transaction[],
  goals: SavingsGoal[],
  settings: UserSettings
): PurchaseDecisionResult => {
  const { price, goalId } = decision;

  const safeBreakdown = calculateSafeToSpend(transactions, goals, settings);
  const safeAvailable = safeBreakdown.safePool;
  const canAffordComfortably = price <= safeAvailable;
  const canAffordTechically = price <= safeBreakdown.currentBalance - settings.emergencyReserve;

  // Goal impact
  let goalImpact: { goalName: string; daysDelayed: number } | null = null;
  if (goalId) {
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
      const stats = calculateGoalStats(goal, transactions);
      const daysDelayed = stats.requiredWeekly > 0
        ? Math.round((price / stats.requiredWeekly) * 7)
        : 0;
      goalImpact = { goalName: goal.name, daysDelayed };
    }
  }

  // Daily spend impact
  const dailyBefore = safeBreakdown.safePerDay;
  const dailyAfter = Math.max(
    Math.floor((safeBreakdown.safePool - price) / safeBreakdown.remainingDays),
    0
  );

  // Recommendation
  let recommendation: 'comfortable' | 'think' | 'notRecommended';
  if (canAffordComfortably && price < safeAvailable * 0.5) {
    recommendation = 'comfortable';
  } else if (canAffordTechically) {
    recommendation = 'think';
  } else {
    recommendation = 'notRecommended';
  }

  const details: string[] = [
    `Safe pool available: ₹${safeAvailable.toLocaleString('en-IN')}`,
    `Daily spend changes: ₹${dailyBefore}/day → ₹${dailyAfter}/day`,
  ];
  if (goalImpact) {
    details.push(`${goalImpact.goalName} goal delayed by ~${goalImpact.daysDelayed} days`);
  }
  if (!canAffordComfortably) {
    details.push('This would reduce your protected money');
  }

  const summary = canAffordComfortably
    ? 'You can afford this comfortably.'
    : canAffordTechically
    ? 'You can technically afford this, but it will impact your goals.'
    : 'This is outside your safe spending range right now.';

  return {
    canAfford: canAffordTechically,
    recommendation,
    safeAvailable,
    goalImpact,
    dailySpendImpact: { before: dailyBefore, after: dailyAfter },
    summary,
    details,
  };
};

// ============================================
// SPENDING BY CATEGORY
// ============================================

export const getSpendingByCategory = (transactions: Transaction[], monthOnly = true) => {
  const expenses = getExpenses(transactions).filter(t =>
    monthOnly ? isThisMonth(t.date) : true
  );

  const categories: Record<string, number> = {};
  for (const e of expenses) {
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  }

  return Object.entries(categories)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
};

// ============================================
// FORECASTING
// ============================================

export const generateForecast = (transactions: Transaction[], months = 6) => {
  const avgMonthlyIncome = (() => {
    const incomes = getIncomes(transactions);
    const byMonth: Record<string, number> = {};
    for (const i of incomes) {
      const key = i.date.slice(0, 7);
      byMonth[key] = (byMonth[key] || 0) + i.amount;
    }
    const vals = Object.values(byMonth);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  })();

  const avgMonthlyExpense = getAverageMonthlyExpense(transactions);
  const currentBalance = getRawBalance(transactions);
  const monthlyNet = avgMonthlyIncome - avgMonthlyExpense;

  const now = new Date();
  const scenarios = ['current', 'save500', 'save1000'] as const;
  const extraSavings = { current: 0, save500: 500, save1000: 1000 };

  return scenarios.map(scenario => {
    const points = Array.from({ length: months + 1 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() + i);
      const balance = currentBalance + (monthlyNet + extraSavings[scenario]) * i;
      return {
        date: date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        [scenario]: Math.round(balance),
      };
    });
    return points;
  });
};

// ============================================
// MONEY LEAK DETECTION
// ============================================

export interface MoneyLeak {
  type: 'small_purchases' | 'recurring' | 'food_delivery' | 'frequent_category';
  title: string;
  description: string;
  monthlyImpact: number;
  annualImpact: number;
  count: number;
}

export const detectMoneyLeaks = (transactions: Transaction[]): MoneyLeak[] => {
  const leaks: MoneyLeak[] = [];
  const expenses = getExpenses(transactions).filter(t => isThisMonth(t.date));

  // Small purchases (under ₹200)
  const smallPurchases = expenses.filter(e => e.amount < 200);
  if (smallPurchases.length >= 5) {
    const total = sumTransactions(smallPurchases);
    leaks.push({
      type: 'small_purchases',
      title: 'Frequent small purchases',
      description: `${smallPurchases.length} purchases under ₹200 this month`,
      monthlyImpact: total,
      annualImpact: total * 12,
      count: smallPurchases.length,
    });
  }

  // Food delivery
  const foodDelivery = expenses.filter(
    e => e.category === 'food' && (e.description.toLowerCase().includes('zomato') ||
      e.description.toLowerCase().includes('swiggy') ||
      e.description.toLowerCase().includes('delivery'))
  );
  if (foodDelivery.length >= 3) {
    const total = sumTransactions(foodDelivery);
    leaks.push({
      type: 'food_delivery',
      title: 'Food delivery habit',
      description: `${foodDelivery.length} delivery orders this month`,
      monthlyImpact: total,
      annualImpact: total * 12,
      count: foodDelivery.length,
    });
  }

  // Recurring subscriptions
  const subscriptions = expenses.filter(e => e.category === 'subscriptions');
  if (subscriptions.length >= 2) {
    const total = sumTransactions(subscriptions);
    leaks.push({
      type: 'recurring',
      title: 'Subscription pile-up',
      description: `${subscriptions.length} active subscriptions`,
      monthlyImpact: total,
      annualImpact: total * 12,
      count: subscriptions.length,
    });
  }

  return leaks;
};

// ============================================
// IMPULSE RISK SCORE
// ============================================

export const calculateImpulseRisk = (
  price: number,
  settings: UserSettings,
  isOnWishlist: boolean,
  waitingPeriodPassed: boolean,
  recentSimilarCount: number
): { risk: 'low' | 'medium' | 'high'; score: number; factors: string[] } => {
  let score = 0;
  const factors: string[] = [];

  const incomeRatio = price / settings.monthlyIncome;
  if (incomeRatio > 0.2) { score += 30; factors.push('High cost relative to income'); }
  else if (incomeRatio > 0.1) { score += 15; factors.push('Moderate cost relative to income'); }

  if (!isOnWishlist) { score += 20; factors.push('Not on your wishlist'); }
  if (!waitingPeriodPassed) { score += 25; factors.push('Waiting period not completed'); }
  if (recentSimilarCount > 2) { score += 15; factors.push('Frequent category purchases'); }

  const risk: 'low' | 'medium' | 'high' =
    score < 25 ? 'low' : score < 55 ? 'medium' : 'high';

  return { risk, score, factors };
};

// ============================================
// WAITING PERIOD CALCULATION
// ============================================

export const calculateWaitingPeriod = (
  price: number,
  thresholds: { low: number; medium: number }
): number => {
  if (price < thresholds.low) return 24;
  if (price < thresholds.medium) return 48;
  return 72;
};

// ============================================
// SPENDING TREND
// ============================================

export const getMonthlySpendingTrend = (transactions: Transaction[]) => {
  const expenses = getExpenses(transactions);
  const byMonth: Record<string, number> = {};

  for (const e of expenses) {
    const key = e.date.slice(0, 7);
    byMonth[key] = (byMonth[key] || 0) + e.amount;
  }

  return Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      amount,
    }));
};

export const getMonthlyIncomeTrend = (transactions: Transaction[]) => {
  const incomes = getIncomes(transactions);
  const byMonth: Record<string, number> = {};

  for (const i of incomes) {
    const key = i.date.slice(0, 7);
    byMonth[key] = (byMonth[key] || 0) + i.amount;
  }

  return Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      amount,
    }));
};

// ============================================
// MOOD ANALYSIS
// ============================================

export const getMoodSpendingAnalysis = (transactions: Transaction[]) => {
  const expenses = getExpenses(transactions).filter(e => e.mood);
  const byMood: Record<string, number[]> = {};

  for (const e of expenses) {
    if (e.mood) {
      if (!byMood[e.mood]) byMood[e.mood] = [];
      byMood[e.mood].push(e.amount);
    }
  }

  return Object.entries(byMood).map(([mood, amounts]) => ({
    mood,
    count: amounts.length,
    total: amounts.reduce((a, b) => a + b, 0),
    average: Math.round(amounts.reduce((a, b) => a + b, 0) / amounts.length),
  })).sort((a, b) => b.average - a.average);
};
