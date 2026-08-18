import React, { useMemo, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, Legend,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge } from '../components/ui/Badge';
import {
  getSpendingByCategory,
  getMonthlySpendingTrend,
  getMonthlyIncomeTrend,
  getMoodSpendingAnalysis,
  detectMoneyLeaks,
  formatCurrencyFull,
  formatCurrency,
  getMonthlyExpenses,
  getMonthlySavings,
  getSavingsRate,
  getAverageDailyExpense,
} from '../utils/calculations';

const CATEGORY_COLORS: Record<string, string> = {
  food: '#34d399', transport: '#60a5fa', shopping: '#f472b6',
  entertainment: '#a78bfa', education: '#fbbf24', health: '#f87171',
  subscriptions: '#2dd4bf', utilities: '#fb923c', travel: '#e879f9', other: '#94a3b8',
};

const moodEmojis: Record<string, string> = {
  happy: '😊', normal: '😐', stressed: '😭', bored: '😴', angry: '😡', celebrating: '🎉',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: ₹{p.value?.toLocaleString('en-IN')}
        </p>
      ))}
    </div>
  );
};

const Insights: React.FC = () => {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<'spending' | 'trends' | 'mood' | 'leaks'>('spending');

  const spendingByCategory = useMemo(() => getSpendingByCategory(state.transactions), [state.transactions]);
  const monthlyExpenses = useMemo(() => getMonthlyExpenses(state.transactions), [state.transactions]);

  const monthlySavings = useMemo(() => getMonthlySavings(state.transactions), [state.transactions]);
  const savingsRate = useMemo(() => getSavingsRate(state.transactions), [state.transactions]);
  const avgDailyExpense = useMemo(() => getAverageDailyExpense(state.transactions), [state.transactions]);
  const spendingTrend = useMemo(() => getMonthlySpendingTrend(state.transactions), [state.transactions]);
  const incomeTrend = useMemo(() => getMonthlyIncomeTrend(state.transactions), [state.transactions]);
  const moodAnalysis = useMemo(() => getMoodSpendingAnalysis(state.transactions), [state.transactions]);
  const moneyLeaks = useMemo(() => detectMoneyLeaks(state.transactions), [state.transactions]);

  // Merge income + expense trends
  const combinedTrend = useMemo(() => {
    const map: Record<string, { month: string; income: number; expenses: number }> = {};
    for (const s of spendingTrend) map[s.month] = { month: s.month, income: 0, expenses: s.amount };
    for (const i of incomeTrend) {
      if (map[i.month]) map[i.month].income = i.amount;
      else map[i.month] = { month: i.month, income: i.amount, expenses: 0 };
    }
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [spendingTrend, incomeTrend]);

  const topCategory = spendingByCategory[0];

  const tabs = ['spending', 'trends', 'mood', 'leaks'] as const;
  const tabLabels = { spending: 'Breakdown', trends: 'Trends', mood: 'Mood', leaks: 'Leaks' };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>Insights</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Where did your money go?</p>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: '1.5rem' }}>
        {[
          { label: 'This month spent', value: formatCurrencyFull(monthlyExpenses), color: 'var(--accent-red)' },
          { label: 'Savings rate', value: `${savingsRate.toFixed(1)}%`, color: 'var(--accent-green)' },
          { label: 'Avg daily spend', value: formatCurrency(avgDailyExpense), color: 'var(--accent-blue)' },
          { label: 'Saved this month', value: formatCurrencyFull(monthlySavings), color: 'var(--accent-purple)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color, fontVariantNumeric: 'tabular-nums', marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-disabled)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: 4, border: '1px solid var(--border)' }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1, padding: '8px', border: 'none', cursor: 'pointer',
              borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600,
              transition: 'all 0.15s ease',
              background: activeTab === tab ? 'var(--accent-purple)' : 'transparent',
              color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      {/* SPENDING BREAKDOWN */}
      {activeTab === 'spending' && (
        <div>
          {topCategory && (
            <div className="card" style={{ marginBottom: 16, background: 'linear-gradient(135deg, var(--accent-purple-muted), transparent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ fontSize: 32 }}>📊</div>
                <div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>Biggest category this month</p>
                  <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: 0, textTransform: 'capitalize' }}>
                    {topCategory.name} · {formatCurrencyFull(topCategory.value)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Donut chart */}
            <div className="card">
              <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>By Category</p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={spendingByCategory}
                    cx="50%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    dataKey="value"
                    stroke="none"
                  >
                    {spendingByCategory.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category list */}
            <div className="card">
              <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Breakdown</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {spendingByCategory.map(cat => {
                  const pct = monthlyExpenses > 0 ? (cat.value / monthlyExpenses) * 100 : 0;
                  return (
                    <div key={cat.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                        <span style={{ color: 'var(--text-primary)', textTransform: 'capitalize', fontWeight: 500 }}>{cat.name}</span>
                        <span style={{ color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrencyFull(cat.value)} · {Math.round(pct)}%
                        </span>
                      </div>
                      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: CATEGORY_COLORS[cat.name] || '#94a3b8', borderRadius: 2, transition: 'width 0.6s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRENDS */}
      {activeTab === 'trends' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Income vs Expenses</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={combinedTrend} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                <Bar dataKey="income" name="Income" fill="var(--accent-green)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="var(--accent-red)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Spending Trend</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={spendingTrend} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="amount" name="Spending" stroke="var(--accent-red)" strokeWidth={2} dot={{ fill: 'var(--accent-red)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* MOOD */}
      {activeTab === 'mood' && (
        <div>
          {moodAnalysis.length < 3 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
              <p style={{ color: 'var(--text-secondary)' }}>Not enough mood data yet.</p>
              <p style={{ color: 'var(--text-disabled)', fontSize: 13 }}>Start tracking your mood when adding expenses to see patterns.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="card" style={{ marginBottom: 4, background: 'var(--accent-purple-muted)', borderColor: 'rgba(167,139,250,0.2)' }}>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
                  💡 You spend the most when you're{' '}
                  <strong style={{ color: 'var(--accent-purple)' }}>{moodAnalysis[0]?.mood}</strong>
                  {' '}— averaging{' '}
                  <strong style={{ color: 'var(--accent-purple)' }}>{formatCurrencyFull(moodAnalysis[0]?.average)}</strong>
                  {' '}per transaction.
                </p>
              </div>

              {moodAnalysis.map(m => {
                const maxAvg = moodAnalysis[0]?.average || 1;
                const pct = (m.average / maxAvg) * 100;
                return (
                  <div key={m.mood} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 28 }}>{moodEmojis[m.mood]}</span>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0, textTransform: 'capitalize' }}>{m.mood}</p>
                          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>{m.count} transactions</p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrencyFull(m.average)} avg
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
                          {formatCurrencyFull(m.total)} total
                        </p>
                      </div>
                    </div>
                    <div style={{ height: 5, background: 'var(--border)', borderRadius: 3 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent-purple)', borderRadius: 3, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MONEY LEAKS */}
      {activeTab === 'leaks' && (
        <div>
          {moneyLeaks.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent-green)', marginBottom: 4 }}>No significant leaks found</p>
              <p style={{ color: 'var(--text-disabled)', fontSize: 13 }}>Your spending patterns look healthy this month.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <AlertTriangle size={16} color="var(--accent-amber)" />
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-amber)' }}>
                  {moneyLeaks.length} potential money leak{moneyLeaks.length > 1 ? 's' : ''} detected
                </span>
              </div>
              {moneyLeaks.map((leak, i) => (
                <div key={i} className="card" style={{ borderLeft: '3px solid var(--accent-amber)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{leak.title}</p>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0' }}>{leak.description}</p>
                    </div>
                    <Badge variant="amber">{leak.count}×</Badge>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div style={{ background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-amber)', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrencyFull(leak.monthlyImpact)}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>per month</p>
                    </div>
                    <div style={{ background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-red)', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrencyFull(leak.annualImpact)}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>per year</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Insights;
