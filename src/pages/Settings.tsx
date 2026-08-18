import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrencyFull } from '../utils/calculations';

const Settings: React.FC = () => {
  const { state, dispatch } = useApp();
  const [name, setName] = useState(state.settings.name);
  const [monthlyIncome, setMonthlyIncome] = useState(String(state.settings.monthlyIncome));
  const [emergencyReserve, setEmergencyReserve] = useState(String(state.settings.emergencyReserve));
  const [savingsGoalPct, setSavingsGoalPct] = useState(String(state.settings.savingsGoalPercentage));
  const [lowThreshold, setLowThreshold] = useState(String(state.settings.waitingPeriodThresholds.low));
  const [medThreshold, setMedThreshold] = useState(String(state.settings.waitingPeriodThresholds.medium));
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: {
        name: name.trim() || state.settings.name,
        monthlyIncome: parseFloat(monthlyIncome) || state.settings.monthlyIncome,
        emergencyReserve: parseFloat(emergencyReserve) || state.settings.emergencyReserve,
        savingsGoalPercentage: parseFloat(savingsGoalPct) || state.settings.savingsGoalPercentage,
        waitingPeriodThresholds: {
          low: parseFloat(lowThreshold) || state.settings.waitingPeriodThresholds.low,
          medium: parseFloat(medThreshold) || state.settings.waitingPeriodThresholds.medium,
        },
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (window.confirm('This will clear all your data and restore the demo data. Continue?')) {
      localStorage.removeItem('futureme_state_v1');
      window.location.reload();
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>Settings</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Personalize your FutureMe experience.</p>
      </div>

      <form onSubmit={handleSave} style={{ maxWidth: 540 }}>

        {/* Profile */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Profile</p>
          <div style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="settings-name">Your Name</label>
            <input id="settings-name" className="form-input" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="form-label" htmlFor="settings-income">Monthly Income (₹)</label>
            <input id="settings-income" className="form-input" type="number" value={monthlyIncome} onChange={e => setMonthlyIncome(e.target.value)} min="0" />
            <p className="hint-text" style={{ marginTop: 4 }}>Used for savings rate calculations and coaching.</p>
          </div>
        </div>

        {/* Safe to Spend settings */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Safe-to-Spend Settings</p>
          <div style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="settings-emergency">Emergency Reserve (₹)</label>
            <input id="settings-emergency" className="form-input" type="number" value={emergencyReserve} onChange={e => setEmergencyReserve(e.target.value)} min="0" />
            <p className="hint-text" style={{ marginTop: 4 }}>Always kept off-limits. Currently: {formatCurrencyFull(parseFloat(emergencyReserve) || 0)}</p>
          </div>
          <div>
            <label className="form-label" htmlFor="settings-savings-pct">Savings Goal (%)</label>
            <input id="settings-savings-pct" className="form-input" type="number" value={savingsGoalPct} onChange={e => setSavingsGoalPct(e.target.value)} min="0" max="100" />
            <p className="hint-text" style={{ marginTop: 4 }}>Target percentage of income to save each month.</p>
          </div>
        </div>

        {/* Cooling-off thresholds */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Impulse Purchase Cooling-Off</p>
          <p className="hint-text" style={{ marginBottom: 16 }}>
            Configure waiting periods for "Wait Before Buying" feature.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="form-label">24h threshold (₹)</label>
              <input className="form-input" type="number" value={lowThreshold} onChange={e => setLowThreshold(e.target.value)} min="0" />
              <p className="hint-text" style={{ marginTop: 4 }}>Under this → 24 hours</p>
            </div>
            <div>
              <label className="form-label">48h threshold (₹)</label>
              <input className="form-input" type="number" value={medThreshold} onChange={e => setMedThreshold(e.target.value)} min="0" />
              <p className="hint-text" style={{ marginTop: 4 }}>Under this → 48h, above → 72h</p>
            </div>
          </div>
        </div>

        {saved && (
          <div style={{ background: 'var(--accent-green-muted)', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: 13, color: 'var(--accent-green)', marginBottom: 16 }}>
            ✅ Settings saved successfully!
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginBottom: 12 }} id="save-settings-btn">
          Save Settings
        </button>
      </form>

      {/* Danger zone */}
      <div className="card" style={{ maxWidth: 540, borderColor: 'rgba(248,113,113,0.2)', marginTop: '1.5rem' }}>
        <p style={{ fontSize: 12, color: 'var(--accent-red)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>⚠️ Danger Zone</p>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Reset all data and restore demo mode. This cannot be undone.
        </p>
        <button type="button" className="btn btn-danger" onClick={handleReset} id="reset-btn">
          Reset to Demo Data
        </button>
      </div>
    </div>
  );
};

export default Settings;
