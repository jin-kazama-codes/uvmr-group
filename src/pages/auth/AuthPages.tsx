import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Building2, Eye, EyeOff, FlaskConical, Lock, ShieldCheck, User, UserPlus } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { UserRole } from '../../types/domain';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';
import { AuroraText, HyperText } from '../../components/magic/TextAnimations';
import { Meteors, Particles } from '../../components/magic/AtmosphereEffects';
import { BorderBeam, MagicCard, ShimmerButton } from '../../components/magic/MagicSurfaces';
import { CursorBacklight } from '../../components/magic/CursorBacklight';

export const LoginPage: React.FC = () => {
  const { loginAsRole } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const portalHint = params.get('portal');

  const [email, setEmail] = useState(
    portalHint === 'admin'
      ? 'admin@uvmrgroup.com'
      : portalHint === 'publisher'
        ? 'karan@meridianstratagem.example'
        : portalHint === 'studio'
          ? 'meera.s@uvmrgroup.com'
          : 'a.deshmukh@apexsupply.example'
  );
  const [password, setPassword] = useState('UVMR-Phase1-Demo');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const routeMap: Record<UserRole, string> = {
    'Super Admin': '/admin',
    'Editorial Lead': '/studio',
    'Research Analyst': '/studio',
    'CRM Sales Manager': '/admin/leads',
    'Publisher Partner': '/publisher',
    'Enterprise Customer': '/account',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!password.trim() || password.trim().length < 4) {
      setAuthError('Authentication Failed: Invalid access key or password.');
      return;
    }

    const lower = email.toLowerCase();
    let role: UserRole = 'Enterprise Customer';
    if (lower.includes('admin')) role = 'Super Admin';
    else if (lower.includes('meridian') || lower.includes('nexus') || lower.includes('publisher')) role = 'Publisher Partner';
    else if (lower.includes('meera') || lower.includes('elena') || lower.includes('studio')) role = 'Research Analyst';

    loginAsRole(role, { email });
    pushToast({ title: `Signed in as ${role}`, description: email });
    navigate(routeMap[role]);
  };

  const quickSwitch = (role: UserRole, target: string) => {
    loginAsRole(role);
    pushToast({ title: `Switched to ${role}`, description: 'Phase 1 session active.' });
    navigate(target);
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)] relative">
      <CursorBacklight />
      <SeoHead
        title="Sign In | UVMR Group Institutional Portal"
        description="Access UVMR Client Account, Publisher Portal, Research Studio, and Admin CRM."
        robots="noindex, nofollow"
      />

      {/* Left Brand Showcase with Particles & Meteors */}
      <div className="lg:col-span-5 bg-[#040915] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <Particles quantity={38} className="opacity-75" />
        <Meteors count={9} />
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(16,245,160,0.32), transparent 45%), radial-gradient(circle at 80% 80%, rgba(255,176,32,0.28), transparent 50%)',
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" aria-label="Return to UVMR Homepage">
            <BrandLogo subtitle="SECURE GATEWAY" size="md" inverted />
          </Link>
          <ThemeToggle compact />
        </div>

        <div className="relative z-10 space-y-5 my-12">
          <StatusBadge tone="emerald" className="!bg-white/10 !text-emerald-300 !border-emerald-400/30">
            <HyperText text="INSTITUTIONAL AUTHENTICATION" className="text-[0.68rem]" />
          </StatusBadge>
          <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
            Unified Access Across <AuroraText>Marketplace, Studio &amp; Liquid Glass CRM</AuroraText>.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            Enterprise buyers manage purchased reports &amp; team seats; vetted publishers publish and track royalties;
            internal analysts author UVMR Research Studio models.
          </p>
        </div>

        <div className="relative z-10 text-xs text-slate-400 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-emerald-400" />
          <span>Phase 1 Frontend Session Simulator (No live credentials transmitted)</span>
        </div>
      </div>

      {/* Right Auth Form + Role Quick Access */}
      <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-12 lg:p-16">
        <div className="max-w-lg w-full mx-auto space-y-6">
          <div>
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">Sign In to UVMR Group</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Need an institutional buyer account?{' '}
              <Link to="/register" className="text-[var(--accent-crimson)] font-semibold hover:underline">
                Create Organization Account &rarr;
              </Link>
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-600/12 border border-red-500/40 text-red-500 text-xs font-semibold flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <BorderBeam>
            <form onSubmit={handleSubmit} className="uvmr-liquid-glass-strong rounded-2xl p-6 space-y-4">
            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Corporate Email *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="uvmr-input"
              />
            </div>

            <div>
              <label htmlFor="auth-pass" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Access Key / Password *
              </label>
              <div className="relative">
                <input
                  id="auth-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="uvmr-input !pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-pressed={showPass}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[0.68rem] text-[var(--text-muted)] mt-1">
                Tip: Enter &lt;4 characters to test the Authentication Failed error banner.
              </p>
            </div>

            <ShimmerButton type="submit" variant="crimson" className="w-full !min-h-[46px]">
              Sign In to Portal
            </ShimmerButton>
          </form>
          </BorderBeam>

          {/* Phase 1 Instant Role Switcher */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Phase 1 Instant Demo Portal Access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <MagicCard liquidGlass className="p-0">
                <button
                  type="button"
                  onClick={() => quickSwitch('Enterprise Customer', '/account')}
                  className="w-full p-3.5 text-left flex items-center gap-3"
                >
                  <User className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
                  <div>
                    <span className="text-xs font-bold block text-[var(--text-primary)]">Customer Account</span>
                    <span className="text-[0.68rem] text-[var(--text-muted)]">Orders, Saved &amp; Settings</span>
                  </div>
                </button>
              </MagicCard>
              <MagicCard liquidGlass className="p-0">
                <button
                  type="button"
                  onClick={() => quickSwitch('Publisher Partner', '/publisher')}
                  className="w-full p-3.5 text-left flex items-center gap-3"
                >
                  <Building2 className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
                  <div>
                    <span className="text-xs font-bold block text-[var(--text-primary)]">Publisher Portal</span>
                    <span className="text-[0.68rem] text-[var(--text-muted)]">Meridian Stratagem</span>
                  </div>
                </button>
              </MagicCard>
              <MagicCard liquidGlass className="p-0">
                <button
                  type="button"
                  onClick={() => quickSwitch('Research Analyst', '/studio')}
                  className="w-full p-3.5 text-left flex items-center gap-3"
                >
                  <FlaskConical className="w-5 h-5 text-[var(--accent-emerald)] shrink-0" />
                  <div>
                    <span className="text-xs font-bold block text-[var(--text-primary)]">Research Studio</span>
                    <span className="text-[0.68rem] text-[var(--text-muted)]">UVMR Original Reports</span>
                  </div>
                </button>
              </MagicCard>
              <MagicCard liquidGlass className="p-0">
                <button
                  type="button"
                  onClick={() => quickSwitch('Super Admin', '/admin')}
                  className="w-full p-3.5 text-left flex items-center gap-3"
                >
                  <ShieldCheck className="w-5 h-5 text-[var(--accent-crimson)] shrink-0" />
                  <div>
                    <span className="text-xs font-bold block text-[var(--text-primary)]">Admin CRM &amp; CMS</span>
                    <span className="text-[0.68rem] text-[var(--text-muted)]">Liquid Glass Control Plane</span>
                  </div>
                </button>
              </MagicCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { loginAsRole, saveAccount, state } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [industry, setIndustry] = useState(state.industries[0]?.name ?? 'Technology & Media');
  const [country, setCountry] = useState('United States');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'Enterprise Customer' | 'Publisher Partner'>('Enterprise Customer');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `acc-${Date.now()}`;
    if (accountType === 'Enterprise Customer') {
      saveAccount({
        id,
        orgName: org,
        primaryContact: fullName,
        email,
        designation: 'Corporate Member',
        industry,
        tier: 'Mid-Market',
        country,
        billingAddress: country,
        totalSpendUsd: 0,
        seatsTotal: 5,
        seatsUsed: 1,
        status: 'Active',
        createdAt: new Date().toISOString().slice(0, 10),
      });
      loginAsRole('Enterprise Customer', {
        name: fullName,
        email,
        organization: org,
        customerId: id,
      });
      pushToast({ title: 'Corporate Account Created', description: `Welcome to UVMR Group, ${fullName}.` });
      navigate('/account');
    } else {
      loginAsRole('Publisher Partner', { name: fullName, email, organization: org });
      pushToast({ title: 'Publisher Onboarding Initiated', description: 'Redirecting to Publisher Portal.' });
      navigate('/publisher');
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
      <SeoHead
        title="Register Corporate Account | UVMR Group"
        description="Create an institutional client or publisher partner account."
        robots="noindex, nofollow"
      />

      <div className="max-w-xl w-full uvmr-card p-6 sm:p-10 space-y-6 bg-[var(--bg-elevated)]">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo subtitle="ONBOARDING" size="sm" />
          </Link>
          <ThemeToggle compact />
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
            Create Institutional Account
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Already registered?{' '}
            <Link to="/login" className="text-[var(--accent-crimson)] font-semibold hover:underline">
              Sign In &rarr;
            </Link>
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['Enterprise Customer', 'Publisher Partner'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setAccountType(t)}
                className={`p-3 rounded-xl border text-xs font-bold transition-colors ${
                  accountType === t
                    ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold mb-1">Full Name *</label>
              <input id="reg-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold mb-1">Corporate Email *</label>
              <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-org" className="block text-xs font-semibold mb-1">Organization *</label>
              <input id="reg-org" required value={org} onChange={(e) => setOrg(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label htmlFor="reg-ind" className="block text-xs font-semibold mb-1">Primary Vertical</label>
              <select id="reg-ind" value={industry} onChange={(e) => setIndustry(e.target.value)} className="uvmr-select">
                {state.industries.map((ind) => (
                  <option key={ind.id}>{ind.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-cty" className="block text-xs font-semibold mb-1">Country</label>
              <input id="reg-cty" value={country} onChange={(e) => setCountry(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label htmlFor="reg-pwd" className="block text-xs font-semibold mb-1">Password *</label>
              <input
                id="reg-pwd"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="uvmr-input"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register &amp; Enter Portal</span>
          </button>
        </form>
      </div>
    </div>
  );
};
