import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  ChartPie,
  PiggyBank,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { landingFeatures, landingStats, testimonials } from '../data/mockData';
import { useFinance } from '../context/FinanceContext';

const previewStats = [
  { label: 'Wallet balance', value: 'Rs 2,13,600', accent: 'from-brand-500 to-indigo-500' },
  { label: 'Monthly spend', value: 'Rs 48,100', accent: 'from-orange-400 to-rose-500' },
  { label: 'Savings score', value: '82%', accent: 'from-emerald-500 to-teal-500' },
];

const portalCards = [
  {
    key: 'client',
    title: 'Client portal',
    description:
      'Track wallets, budgets, savings goals, and personal investments in one premium workspace.',
  },
  {
    key: 'admin',
    title: 'Admin portal',
    description:
      'Review budget health, monitor platform metrics, and manage the financial control view.',
  },
];

const featureIcons = [Wallet, PiggyBank, ShieldCheck, ChartPie];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loginAsDemo } = useFinance();

  async function openDemo(portal) {
    const result = await loginAsDemo(portal === 'admin' ? 'Admin' : 'Client');
    if (result?.ok) {
      navigate('/app/dashboard');
    }
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <Link
            to={isAuthenticated ? '/app/dashboard' : '/login?portal=client'}
            className="hidden rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 sm:inline-flex"
          >
            {isAuthenticated ? 'Open dashboard' : 'Client login'}
          </Link>
          <Link to={isAuthenticated ? '/app/dashboard' : '/login?portal=admin'}>
            <Button variant="gradient">{isAuthenticated ? 'Go to app' : 'Admin portal'}</Button>
          </Link>
        </div>
      </header>

      <section className="hero-grid relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pb-28 lg:pt-16">
          <div>
            <motion.span
              className="glass-chip"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Premium budget system frontend for college project evaluation
            </motion.span>
            <motion.h1
              className="mt-6 max-w-4xl text-5xl font-bold leading-tight text-white sm:text-6xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              SmartBudgetSystem with elegant client and admin portals
            </motion.h1>
            <motion.p
              className="mt-6 max-w-2xl text-lg leading-8 text-slate-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
            >
              A modern financial dashboard experience for personal wallet tracking, budgeting,
              goal-based saving, portfolio planning, and analytics with polished client/admin
              entry flows.
            </motion.p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {portalCards.map((portal) => (
                <motion.div
                  key={portal.key}
                  className="glass-panel p-5"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-lg font-bold text-white">{portal.title}</p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{portal.description}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link to={`/login?portal=${portal.key}`}>
                      <Button variant="subtle">
                        Open login
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to={`/register?portal=${portal.key}`}>
                      <Button variant="subtle">Create account</Button>
                    </Link>
                    <Button variant="subtle" onClick={() => openDemo(portal.key)}>
                      Demo access
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {landingStats.map((item, index) => (
                <motion.div
                  key={item.label}
                  className="glass-panel p-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.08 }}
                >
                  <p className="text-3xl font-bold text-white">{item.value}</p>
                  <p className="mt-2 text-sm text-slate-400">{item.label}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div
            className="glass-panel dashboard-gradient p-6 shadow-[0_30px_100px_rgba(2,6,23,0.45)]"
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-300">SmartBudgetSystem preview</p>
                <h2 className="mt-2 text-3xl font-bold text-white">Fintech command center</h2>
              </div>
              <span className="glass-chip">Live demo</span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {previewStats.map((item) => (
                <div key={item.label} className="rounded-3xl bg-white/[0.08] p-4">
                  <div className={`h-1.5 rounded-full bg-gradient-to-r ${item.accent}`} />
                  <p className="mt-4 text-sm text-slate-300">{item.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-3xl bg-white/[0.08] p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-white">Cashflow snapshot</p>
                  <span className="text-xs text-slate-300">Last 6 months</span>
                </div>
                <div className="mt-6 flex h-48 items-end gap-3">
                  {[48, 64, 56, 72, 68, 84].map((height, index) => (
                    <div key={index} className="flex flex-1 flex-col items-center gap-3">
                      <div
                        className="w-full rounded-t-3xl bg-gradient-to-t from-brand-500 via-indigo-400 to-emerald-400"
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-xs text-slate-300">
                        {['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'][index]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl bg-white/[0.08] p-5">
                  <p className="font-semibold text-white">Budget health</p>
                  <p className="mt-3 text-4xl font-bold text-emerald-300">92%</p>
                  <p className="mt-2 text-sm text-slate-300">
                    Core spending categories remain within planned limits.
                  </p>
                </div>
                <div className="rounded-3xl bg-white/[0.08] p-5">
                  <p className="font-semibold text-white">Latest activity</p>
                  <div className="mt-4 space-y-3">
                    {[
                      'Travel wallet funded',
                      'Food budget nearing target',
                      'Portfolio return above baseline',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-3 text-sm text-slate-200">
                        <BadgeCheck className="h-4 w-4 text-emerald-300" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {landingFeatures.map((feature, index) => {
            const Icon = featureIcons[index];

            return (
              <Card key={feature.title} className="p-6">
                <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-950">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="bg-white py-16 text-slate-900">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">
              Why it stands out
            </p>
            <h2 className="mt-4 text-4xl font-bold">
              Built to look like a real fintech platform, not a generic classroom mockup.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              The interface combines premium visuals, modular React architecture, and a clear
              client/admin access model so it is easier to present and extend later.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                'Responsive desktop, tablet, and mobile layouts',
                'Client and admin portal entry flows',
                'Reusable cards, tables, charts, and modal forms',
                'Clean structure for future backend integration',
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="p-6">
                <p className="text-base leading-8 text-slate-600">"{testimonial.quote}"</p>
                <div className="mt-6">
                  <p className="font-bold text-slate-950">{testimonial.name}</p>
                  <p className="text-sm text-slate-500">{testimonial.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
