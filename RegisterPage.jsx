import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import Logo from '../../components/Logo';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import { useFinance } from '../../context/FinanceContext';

const portalCopy = {
  client: {
    label: 'Client Portal',
    icon: Wallet,
    accent: 'text-emerald-300',
    title: 'Create your personal SmartBudgetSystem workspace',
    description: 'Set up a client account to access wallet tracking, budgets, savings goals, and investment planning.',
  },
  admin: {
    label: 'Admin Portal',
    icon: ShieldCheck,
    accent: 'text-brand-300',
    title: 'Create your administrative SmartBudgetSystem portal',
    description: 'Set up an admin view for review, presentation, and control-center style monitoring.',
  },
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { register } = useFinance();
  const initialPortal = searchParams.get('portal') === 'admin' ? 'admin' : 'client';
  const [portal, setPortal] = useState(initialPortal);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    monthlyIncome: '',
    workspaceName: '',
    accessCode: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setSearchParams({ portal });
    setErrors({});
  }, [portal, setSearchParams]);

  function handleChange(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (portal === 'client' && (!form.monthlyIncome || Number(form.monthlyIncome) <= 0)) {
      nextErrors.monthlyIncome = 'Enter a valid monthly income.';
    }

    if (portal === 'admin' && form.accessCode.trim().length < 4) {
      nextErrors.accessCode = 'Enter a valid admin access code.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = await register({
      ...form,
      role: portal === 'admin' ? 'Admin' : 'Client',
      monthlyIncome: portal === 'client' ? form.monthlyIncome : 0,
    });
    if (result?.ok) {
      navigate('/app/dashboard');
    }
  }

  const activePortal = portalCopy[portal];
  const PortalIcon = activePortal.icon;

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl lg:grid-cols-[1.02fr_0.98fr]">
        <div className="bg-white p-8 text-slate-900 sm:p-10">
          <div className="flex gap-3 rounded-2xl bg-slate-100 p-1">
            {['client', 'admin'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPortal(item)}
                className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  portal === item ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {portalCopy[item].label}
              </button>
            ))}
          </div>

          <h1 className="mt-8 text-3xl font-bold">{activePortal.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{activePortal.description}</p>

          <form className="mt-8 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
            <div className="sm:col-span-2">
              <FormField
                label="Full name"
                value={form.name}
                onChange={(event) => handleChange('name', event.target.value)}
                error={errors.name}
                placeholder="Enter your full name"
              />
            </div>
            <div className="sm:col-span-2">
              <FormField
                label="Email address"
                type="email"
                value={form.email}
                onChange={(event) => handleChange('email', event.target.value)}
                error={errors.email}
                placeholder="you@example.com"
              />
            </div>
            <FormField
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => handleChange('password', event.target.value)}
              error={errors.password}
              placeholder="Minimum 6 characters"
            />
            <FormField
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={(event) => handleChange('confirmPassword', event.target.value)}
              error={errors.confirmPassword}
              placeholder="Repeat password"
            />

            {portal === 'client' ? (
              <div className="sm:col-span-2">
                <FormField
                  label="Monthly income"
                  type="number"
                  value={form.monthlyIncome}
                  onChange={(event) => handleChange('monthlyIncome', event.target.value)}
                  error={errors.monthlyIncome}
                  placeholder="Estimated monthly income"
                />
              </div>
            ) : (
              <>
                <FormField
                  label="Workspace name"
                  value={form.workspaceName}
                  onChange={(event) => handleChange('workspaceName', event.target.value)}
                  placeholder="Budget control room"
                />
                <FormField
                  label="Admin access code"
                  value={form.accessCode}
                  onChange={(event) => handleChange('accessCode', event.target.value)}
                  error={errors.accessCode}
                  placeholder="Enter access code"
                />
              </>
            )}

            <div className="sm:col-span-2">
              <Button type="submit" variant="gradient" size="lg" className="w-full">
                Create account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>

          <p className="mt-8 text-sm text-slate-500">
            Already have access?{' '}
            <Link to={`/login?portal=${portal}`} className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in instead
            </Link>
          </p>
        </div>

        <div className="dashboard-gradient flex flex-col justify-between p-8 text-white sm:p-10">
          <div>
            <Logo />
            <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100">
              <Sparkles className={`h-4 w-4 ${activePortal.accent}`} />
              {activePortal.label}
            </div>
            <h2 className="mt-6 text-4xl font-bold">Build, present, and expand with confidence.</h2>
            <p className="mt-4 max-w-md text-base leading-8 text-slate-300">
              The interface is organized for both polished demonstrations and future backend integration.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { value: '11', label: 'Core pages' },
              { value: '2', label: 'Portal modes' },
              { value: '100%', label: 'Responsive UI' },
            ].map((item) => (
              <div key={item.label} className="rounded-3xl bg-white/10 p-4">
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="mt-2 text-sm text-slate-300">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
