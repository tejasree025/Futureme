import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

// ============================================
// COUNTRY CODES
// ============================================
const COUNTRY_CODES = [
  { code: '+91', flag: '🇮🇳', name: 'India' },
  { code: '+1', flag: '🇺🇸', name: 'USA' },
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+65', flag: '🇸🇬', name: 'Singapore' },
  { code: '+61', flag: '🇦🇺', name: 'Australia' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
];

// ============================================
// OTP INPUT COMPONENT
// ============================================
const OtpInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
}> = ({ value, onChange }) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handleChange = (i: number, char: string) => {
    const digit = char.replace(/\D/g, '').slice(-1);
    const arr = value.split('');
    arr[i] = digit;
    const clean = arr.slice(0, 6);
    while (clean.length < 6) clean.push('');
    onChange(clean.join(''));
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(pasted.padEnd(6, '').slice(0, 6));
    if (pasted.length >= 6) inputs.current[5]?.focus();
    else inputs.current[pasted.length]?.focus();
    e.preventDefault();
  };

  return (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i}
          ref={el => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onKeyDown={e => handleKeyDown(i, e)}
          onChange={e => handleChange(i, e.target.value)}
          onPaste={handlePaste}
          style={{
            width: 48, height: 56,
            textAlign: 'center',
            fontSize: 22, fontWeight: 700,
            background: 'var(--bg-elevated)',
            border: `1px solid ${value[i] ? 'var(--accent-purple)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            outline: 'none',
            transition: 'border-color 0.15s ease',
            caretColor: 'var(--accent-purple)',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
          onBlur={e => { e.target.style.borderColor = value[i] ? 'var(--accent-purple)' : 'var(--border)'; }}
          aria-label={`OTP digit ${i + 1}`}
        />
      ))}
    </div>
  );
};

// ============================================
// LOGIN PAGE
// ============================================
const Login: React.FC = () => {
  const navigate = useNavigate();
  const { user, isFirebaseReady, sendOtp, verifyOtp, phoneDisplay, authError, clearError } = useAuth();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('      '); // 6 spaces = 6 empty slots
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [localError, setLocalError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  // Resend countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const fullPhone = countryCode.code + phone.replace(/\s/g, '');

  const handleSendOtp = async () => {
    setLocalError('');
    clearError();

    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setLocalError('Enter a valid phone number.');
      return;
    }

    if (!isFirebaseReady) {
      setLocalError('Firebase is not configured yet. Add your Firebase config to the .env file.');
      return;
    }

    setLoading(true);
    try {
      await sendOtp(fullPhone);
      setStep('otp');
      setResendTimer(30);
    } catch {
      // error is in authError from context
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLocalError('');
    clearError();
    const otpClean = otp.replace(/\s/g, '');
    if (otpClean.length < 6) {
      setLocalError('Enter the 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(otpClean);
      // Navigation handled by useEffect above
    } catch {
      // error is in authError
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setOtp('      ');
    setLoading(true);
    try {
      await sendOtp(fullPhone);
      setResendTimer(30);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const error = localError || authError;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
    }}>
      {/* reCAPTCHA container — invisible */}
      <div id="recaptcha-container" />

      <div style={{ width: '100%', maxWidth: 380 }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
          <h1 style={{
            fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em',
            color: 'var(--text-primary)', margin: '0 0 8px',
          }}>
            FutureMe
          </h1>
          <p style={{
            fontSize: 15, color: 'var(--text-secondary)',
            lineHeight: 1.5, margin: 0,
          }}>
            Your money.<br />Your future.
          </p>
        </div>

        {/* ===== PHONE STEP ===== */}
        {step === 'phone' && (
          <div>
            <p style={{
              fontSize: 14, color: 'var(--text-secondary)',
              textAlign: 'center', marginBottom: '1.5rem',
            }}>
              Continue with your phone
            </p>

            {/* Country + Phone input row */}
            <div style={{
              display: 'flex', gap: 8, marginBottom: 12, position: 'relative',
            }}>
              {/* Country selector */}
              <button
                type="button"
                onClick={() => setShowCountryPicker(p => !p)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '0 12px', height: 52,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  fontSize: 14, fontWeight: 600, flexShrink: 0,
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent-purple)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
              >
                <span>{countryCode.flag}</span>
                <span>{countryCode.code}</span>
                <ChevronDown size={13} color="var(--text-disabled)" />
              </button>

              {/* Phone number */}
              <input
                type="tel"
                placeholder="Phone number"
                value={phone}
                onChange={e => { setPhone(e.target.value.replace(/[^\d\s-]/g, '')); setLocalError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                style={{
                  flex: 1, height: 52, padding: '0 14px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)', fontSize: 16,
                  outline: 'none', transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                autoFocus
                id="phone-input"
              />

              {/* Country picker dropdown */}
              {showCountryPicker && (
                <div style={{
                  position: 'absolute', top: 60, left: 0, zIndex: 50,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  minWidth: 200, overflow: 'hidden',
                }}>
                  {COUNTRY_CODES.map(cc => (
                    <button
                      key={cc.code}
                      type="button"
                      onClick={() => { setCountryCode(cc); setShowCountryPicker(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        width: '100%', padding: '10px 14px',
                        background: cc.code === countryCode.code ? 'var(--bg-hover)' : 'transparent',
                        border: 'none', cursor: 'pointer',
                        color: 'var(--text-primary)', fontSize: 14, textAlign: 'left',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = cc.code === countryCode.code ? 'var(--bg-hover)' : 'transparent'; }}
                    >
                      <span>{cc.flag}</span>
                      <span style={{ flex: 1 }}>{cc.name}</span>
                      <span style={{ color: 'var(--text-disabled)' }}>{cc.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <p style={{ fontSize: 13, color: 'var(--accent-red)', marginBottom: 12, textAlign: 'center' }}>
                {error}
              </p>
            )}

            {!isFirebaseReady && (
              <div style={{
                background: 'var(--accent-amber-muted)',
                border: '1px solid rgba(251,191,36,0.3)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 14px', fontSize: 12,
                color: 'var(--accent-amber)', marginBottom: 12,
              }}>
                ⚠️ Firebase not configured. Add your config to <code>.env</code> to enable OTP login.
              </div>
            )}

            <button
              id="send-otp-btn"
              onClick={handleSendOtp}
              disabled={loading}
              style={{
                width: '100%', height: 52,
                background: loading ? 'var(--bg-hover)' : 'var(--accent-purple)',
                border: 'none', borderRadius: 'var(--radius-md)',
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s ease',
                letterSpacing: '-0.01em',
              }}
            >
              {loading ? 'Sending...' : (
                <><ArrowRight size={18} /> Send OTP</>
              )}
            </button>

            <p style={{ fontSize: 12, color: 'var(--text-disabled)', textAlign: 'center', marginTop: 14 }}>
              We'll send a verification code to your phone.
            </p>
          </div>
        )}

        {/* ===== OTP STEP ===== */}
        {step === 'otp' && (
          <div>
            <p style={{
              fontSize: 14, color: 'var(--text-secondary)',
              textAlign: 'center', marginBottom: 6,
            }}>
              Enter the code we sent to
            </p>
            <p style={{
              fontSize: 15, fontWeight: 700, color: 'var(--text-primary)',
              textAlign: 'center', marginBottom: '2rem',
            }}>
              {phoneDisplay}
            </p>

            <div style={{ marginBottom: 20 }}>
              <OtpInput value={otp} onChange={setOtp} />
            </div>

            {error && (
              <p style={{ fontSize: 13, color: 'var(--accent-red)', marginBottom: 12, textAlign: 'center' }}>
                {error}
              </p>
            )}

            <button
              id="verify-otp-btn"
              onClick={handleVerifyOtp}
              disabled={loading}
              style={{
                width: '100%', height: 52,
                background: loading ? 'var(--bg-hover)' : 'var(--accent-purple)',
                border: 'none', borderRadius: 'var(--radius-md)',
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s ease',
              }}
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>

            <div style={{
              display: 'flex', justifyContent: 'space-between',
              marginTop: 20, fontSize: 13,
            }}>
              <button
                type="button"
                onClick={() => { setStep('phone'); setOtp('      '); clearError(); }}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0 }}
              >
                Change number
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={resendTimer > 0}
                style={{
                  background: 'none', border: 'none', cursor: resendTimer > 0 ? 'default' : 'pointer',
                  color: resendTimer > 0 ? 'var(--text-disabled)' : 'var(--accent-purple)',
                  display: 'flex', alignItems: 'center', gap: 4, padding: 0,
                  fontSize: 13,
                }}
              >
                {resendTimer > 0 ? (
                  `Resend in ${resendTimer}s`
                ) : (
                  <><RefreshCw size={13} />Resend OTP</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
