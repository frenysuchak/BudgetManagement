import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Wallet } from 'lucide-react';
import Logo from '../../components/Logo';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FormField from '../../components/ui/FormField';
import { useFinance } from '../../context/FinanceContext';

const portalCopy = {
  client: {
    label: 'Client Portal',
    icon: Wallet,
    color: 'text-emerald-300',
    email: 'user@smartbudgetsystem.com',
    password: 'User@123',
    title: 'Return to your personal finance workspace.',
    description: 'Access wallets, budgets, savings goals, investments, and reports in one elegant dashboard.',
    bullets: [
      'Personal balance and budget tracking',
      'Savings goals and investment planner',
      'Presentation-ready analytics and charts',
    ],
  },
  admin: {
    label: 'Admin Portal',
    icon: ShieldCheck,
    color: 'text-brand-300',
    email: 'admin@smartbudgetsystem.com',
    password: 'Admin@123',
    title: 'Open the administrative budget control portal.',
    description: 'Review financial health, monitor budget status, and access the management-facing command center.',
    bullets: [
      'Administrative finance oversight',
      'Control-focused dashboard access',
      'Clean portal flow for evaluation demos',
    ],
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, loginAsDemo } = useFinance();
  const initialPortal = searchParams.get('portal') === 'admin' ? 'admin' : 'client';
  const [portal, setPortal] = useState(initialPortal);
  const [form, setForm] = useState({
    email: portalCopy[initialPortal].email,
    password: portalCopy[initialPortal].password,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setSearchParams({ portal });
    setForm({
      email: portalCopy[portal].email,
      password: portalCopy[portal].password,
    });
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

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = await login({
      ...form,
      role: portal === 'admin' ? 'Admin' : 'Client',
    });
    if (result.ok) {
      navigate('/app/dashboard');
    }
  }

  async function openDemo() {
    const result = await loginAsDemo(portal === 'admin' ? 'Admin' : 'Client');
    if (result?.ok) {
      navigate('/app/dashboard');
    }
  }

  const activePortal = portalCopy[portal];
  const PortalIcon = activePortal.icon;

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl lg:grid-cols-[0.95fr_1.05fr]">
        <div className="dashboard-gradient flex flex-col justify-between p-8 text-white sm:p-10">
          <div>
            <Logo />
            <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100">
              <PortalIcon className={`h-4 w-4 ${activePortal.color}`} />
              {activePortal.label}
            </div>
            <h1 className="mt-4 text-4xl font-bold">{activePortal.title}</h1>
            <p className="mt-4 max-w-md text-base leading-8 text-slate-300">{activePortal.description}</p>
          </div>

          <div className="space-y-4">
            {activePortal.bullets.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/[0.08] px-4 py-3 text-sm text-slate-100">
                <CheckCircle2 className={`h-4 w-4 ${activePortal.color}`} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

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

          <h2 className="mt-8 text-3xl font-bold">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Use the demo credentials below or sign in with your own values.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <FormField
              label="Email address"
              type="email"
              value={form.email}
              onChange={(event) => handleChange('email', event.target.value)}
              error={errors.email}
              placeholder="you@example.com"
            />
            <FormField
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => handleChange('password', event.target.value)}
              error={errors.password}
              placeholder="Enter your password"
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" variant="gradient" className="flex-1">
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button type="button" variant="secondary" className="flex-1" onClick={openDemo}>
                Open demo
              </Button>
            </div>
          </form>

          <Card className="mt-8 p-5">
            <p className="text-sm font-semibold text-slate-950">{activePortal.label} demo</p>
            <p className="mt-2 text-sm text-slate-500">
              Email: <span className="font-semibold text-slate-900">{activePortal.email}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Password: <span className="font-semibold text-slate-900">{activePortal.password}</span>
            </p>
          </Card>

          <p className="mt-8 text-sm text-slate-500">
            Need an account?{' '}
            <Link to={`/register?portal=${portal}`} className="font-semibold text-brand-600 hover:text-brand-700">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
