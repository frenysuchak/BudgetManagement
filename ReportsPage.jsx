import { useState, useTransition } from 'react';
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { reportHighlights } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';
import Card from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import SectionHeading from '../../components/ui/SectionHeading';

const palette = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b'];

export default function ReportsPage() {
  const { budgetPerformance, categoryBreakdown, investmentReturns, monthlyExpenses, spendingTrend, totalBalance } =
    useFinance();
  const [range, setRange] = useState(6);
  const [isPending, startTransition] = useTransition();

  const visibleTrend = spendingTrend.slice(-range);
  const overspentCount = budgetPerformance.filter((budget) => budget.status === 'overspent').length;

  function handleRangeChange(nextRange) {
    startTransition(() => {
      setRange(nextRange);
    });
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Reports & analytics"
        title="Presentation-ready analytics for SmartBudgetSystem"
        description="Use this page to explain financial trends with concise visuals and summary highlights."
        action={
          <div className="flex gap-3">
            {[3, 6].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleRangeChange(item)}
                className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                  range === item ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item} months
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-slate-500">Tracked assets</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(totalBalance)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-slate-500">Monthly expense load</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(monthlyExpenses)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-slate-500">Investment returns</p>
          <p className="mt-3 text-3xl font-bold text-emerald-600">{formatCurrency(investmentReturns)}</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.16fr_0.84fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Cashflow analytics"
            title="Income, expense, and savings movement"
            description="The range selector uses transition-based updates for a smoother reporting experience."
          />
          <div className="mt-6 h-80">
            {isPending ? (
              <LoadingState lines={6} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visibleTrend}>
                  <defs>
                    <linearGradient id="reportExpenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="reportSavingsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area dataKey="expenses" stroke="#2563eb" fill="url(#reportExpenseFill)" strokeWidth={3} />
                  <Area dataKey="savings" stroke="#10b981" fill="url(#reportSavingsFill)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <SectionHeading
            eyebrow="Breakdown"
            title="Category mix"
            description="A concise chart that makes expense composition easy to explain."
          />
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="value" nameKey="category" innerRadius={68} outerRadius={100}>
                  {categoryBreakdown.map((slice, index) => (
                    <Cell key={slice.category} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
            Overspent categories this cycle: <span className="font-semibold text-slate-950">{overspentCount}</span>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Highlights"
            title="Evaluator summary"
            description="Short analytical takeaways that work well in a walkthrough or viva."
          />
          <div className="mt-5 space-y-3">
            {reportHighlights.map((highlight) => (
              <div key={highlight} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                {highlight}
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: BarChart3,
              title: 'Spending visibility',
              description: 'Filterable trend analysis across the recent cycle.',
            },
            {
              icon: PieChartIcon,
              title: 'Category intelligence',
              description: 'Clean breakdowns help surface cost concentration fast.',
            },
            {
              icon: TrendingUp,
              title: 'Growth analysis',
              description: 'Investment return summaries complement budgeting and savings.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6">
                <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{item.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
