import React, { useState, useEffect } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

interface AuthDashboardProps {
  initialMode?: 'signup' | 'login';
  onModeChange?: (mode: 'signup' | 'login') => void;
  onAuthSuccess: (email: string) => void;
  onBackToLanding: () => void;
}

const ALL_WORLD_COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia',
  'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belgium', 'Belize',
  'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria',
  'Burkina Faso', 'Cambodia', 'Cameroon', 'Canada', 'Chile', 'China', 'Colombia', 'Costa Rica',
  'Croatia', 'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Dominican Republic', 'Ecuador', 'Egypt',
  'El Salvador', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Georgia', 'Germany', 'Ghana',
  'Greece', 'Guatemala', 'Honduras', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran',
  'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait',
  'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Libya', 'Lithuania', 'Luxembourg', 'Malaysia', 'Maldives',
  'Mali', 'Malta', 'Mauritius', 'Mexico', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco',
  'Mozambique', 'Myanmar', 'Namibia', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Nigeria',
  'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palestine', 'Panama', 'Paraguay', 'Peru',
  'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saudi Arabia',
  'Senegal', 'Serbia', 'Singapore', 'Slovakia', 'Slovenia', 'Somalia', 'South Africa', 'South Korea',
  'Spain', 'Sri Lanka', 'Sudan', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania',
  'Thailand', 'Tunisia', 'Turkey', 'Turkmenistan', 'Uganda', 'Ukraine', 'United Arab Emirates',
  'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Venezuela', 'Vietnam', 'Yemen',
  'Zambia', 'Zimbabwe',
];

const CURRENCIES = [
  'USD',
  'USDT',
  'PKR',
  'INR',
  'EUR',
  'GBP',
  'AED',
  'CAD',
  'AUD',
  'BRL',
];

export const AuthDashboard: React.FC<AuthDashboardProps> = ({
  initialMode = 'signup',
  onModeChange,
  onAuthSuccess,
}) => {
  const [authMode, setAuthMode] = useState<'signup' | 'login'>(initialMode);
  const [country, setCountry] = useState('Pakistan');
  const [currency, setCurrency] = useState('USD');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasPromo, setHasPromo] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [confirmAge, setConfirmAge] = useState(true);
  const [confirmNonUS, setConfirmNonUS] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMsg, setForgotMsg] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Sync whenever header Log in / Sign up buttons change initialMode while already on auth page
  useEffect(() => {
    setAuthMode(initialMode);
    setError('');
    setForgotMsg('');
  }, [initialMode]);

  const switchMode = (nextMode: 'signup' | 'login') => {
    setAuthMode(nextMode);
    setError('');
    setForgotMsg('');
    if (onModeChange) {
      onModeChange(nextMode);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setForgotMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (authMode === 'signup' && !confirmAge) {
      setError('Please confirm that you are 18 years old or older.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onAuthSuccess(cleanEmail);
    }, 350);
  };

  return (
    <div className="relative min-h-[82vh] w-full flex flex-col items-center justify-center py-10 px-4">
      <div className="w-full max-w-[440px] relative z-10 flex flex-col items-center">
        {/* Top Heading matching 06:20 & 07:15 in video */}
        <h1 className="text-2xl sm:text-3xl font-black text-white text-center mb-6 tracking-tight">
          {authMode === 'login' ? 'Sign In To Your Account' : 'Registration'}
        </h1>

        {/* Separate Switcher Box: Login | Registration */}
        <div className="inline-flex items-center p-1.5 rounded-xl bg-[#222738] border border-[#2f364d] mb-6 shadow-lg">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`px-6 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              authMode === 'login'
                ? 'bg-[#32394f] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`px-6 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              authMode === 'signup'
                ? 'bg-[#32394f] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Registration
          </button>
        </div>

        {/* Main Form Card */}
        <div className="w-full rounded-2xl bg-[#1c202e] border border-[#2c3347] p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/80 border border-red-700/70 text-red-200 text-xs font-semibold">
              {error}
            </div>
          )}

          {forgotMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-950/80 border border-emerald-700/70 text-emerald-200 text-xs font-semibold">
              {forgotMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <>
                {/* Country / Region of residence (All Countries in the World) */}
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Country / Region of residence
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-lg bg-[#161925] border border-[#2f364d] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                  >
                    {ALL_WORLD_COUNTRIES.map((c) => (
                      <option key={c} value={c} className="bg-[#161925] text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Currency */}
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-lg bg-[#161925] border border-[#2f364d] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur} className="bg-[#161925] text-white">
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full px-3.5 py-3 rounded-lg bg-[#161925] border border-[#2f364d] text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#2d7ef7]"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full pl-3.5 pr-10 py-3 rounded-lg bg-[#161925] border border-[#2f364d] text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#2d7ef7]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authMode === 'signup' ? (
              <>
                {/* Optional Promo Code */}
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hasPromo}
                      onChange={(e) => setHasPromo(e.target.checked)}
                      className="w-4 h-4 rounded border-[#3b435e] bg-[#161925] text-[#2d7ef7] focus:ring-0"
                    />
                    <span>Promo code (optional)</span>
                  </label>

                  {hasPromo && (
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter promo code (optional)"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#161925] border border-[#2f364d] text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#2d7ef7]"
                    />
                  )}
                </div>

                {/* Confirmation Checkboxes */}
                <div className="space-y-3 pt-1">
                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none leading-relaxed">
                    <input
                      type="checkbox"
                      checked={confirmAge}
                      onChange={(e) => setConfirmAge(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#3b435e] bg-[#161925] text-[#2d7ef7] focus:ring-0 shrink-0"
                    />
                    <span>
                      I confirm that I am 18 years old or older and accept{' '}
                      <span className="text-[#2d7ef7] underline">Service Agreement</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none leading-relaxed">
                    <input
                      type="checkbox"
                      checked={confirmNonUS}
                      onChange={(e) => setConfirmNonUS(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#3b435e] bg-[#161925] text-[#2d7ef7] focus:ring-0 shrink-0"
                    />
                    <span>
                      I declare and confirm that I am not a citizen or resident of the US for tax purposes
                    </span>
                  </label>
                </div>

                {/* Submit Button: Strictly "Registration" */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3.5 px-6 rounded-lg bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-bold text-sm shadow-lg shadow-[#2d7ef7]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{isLoading ? 'Processing...' : 'Registration'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                {/* Remember me & Forgot your password? */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#3b435e] bg-[#161925] text-[#2d7ef7] focus:ring-0"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setForgotMsg(
                        email.trim()
                          ? `Password reset instructions sent to ${email.trim()}.`
                          : 'Enter your email above to receive a password reset link.'
                      )
                    }
                    className="text-xs text-[#2d7ef7] hover:underline cursor-pointer"
                  >
                    Forgot your password?
                  </button>
                </div>

                {/* Submit Button: Strictly "Sign in" */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3.5 px-6 rounded-lg bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-bold text-sm shadow-lg shadow-[#2d7ef7]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{isLoading ? 'Signing in...' : 'Sign in'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
