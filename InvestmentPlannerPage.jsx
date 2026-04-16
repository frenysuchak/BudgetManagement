import { useState } from 'react';
import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrainCircuit, PieChart as PieChartIcon, Sparkles, TrendingUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { investmentTips } from '../../data/mockData';
import { formatCurrency, formatPercent } from '../../lib/utils';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import FormField from '../../components/ui/FormField';
import InvestmentCard from '../../components/data/InvestmentCard';
import SectionHeading from '../../components/ui/SectionHeading';

const palette = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b'];

export default function InvestmentPlannerPage() {
  const { investmentPerformance, investments, portfolioAllocation } = useFinance();
  const [simulation, setSimulation] = useState({
    amount: 50000,
    monthlyContribution: 5000,
    years: 5,
    annualReturn: 12,
  });

  const annualRate = Number(simulation.annualReturn) / 100;
  const months = Number(simulation.years) * 12;
  const monthlyRate = annualRate / 12;
  const futureValue =
    Number(simulation.amount) * (1 + annualRate) ** Number(simulation.years) +
    Number(simulation.monthlyContribution) *
      (((1 + monthlyRate) ** months - 1) / (monthlyRate || 1)) *
      (1 + monthlyRate);
  const investedCapital =
    Number(simulation.amount) + Number(simulation.monthlyContribution) * months;
  const estimatedReturns = Math.max(0, futureValue - investedCapital);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Investment planner"
        title="Model portfolio growth and allocation with a modern investor-style UI"
        description="Present existing positions, simulate future returns, and explain asset distribution with clean visual components."
      />

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Simulation"
            title="Future value estimator"
            description="Adjust the assumptions to show how disciplined contributions can grow over time."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <FormField
              label="Initial amount"
              type="number"
              value={simulation.amount}
              onChange={(event) =>
                setSimulation((current) => ({ ...current, amount: Number(event.target.value) }))
              }
            />
            <FormField
              label="Monthly contribution"
              type="number"
              value={simulation.monthlyContribution}
              onChange={(event) =>
                setSimulation((current) => ({
                  ...current,
                  monthlyContribution: Number(event.target.value),
                }))
              }
            />
            <FormField
              label="Years"
              type="number"
              value={simulation.years}
              onChange={(event) =>
                setSimulation((current) => ({ ...current, years: Number(event.target.value) }))
              }
            />
            <FormField
              label="Expected annual return (%)"
              type="number"
              value={simulation.annualReturn}
              onChange={(event) =>
                setSimulation((current) => ({
                  ...current,
                  annualReturn: Number(event.target.value),
                }))
              }
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-500">Future portfolio value</p>
              <p className="mt-3 text-2xl font-bold text-slate-950">{formatCurrency(futureValue)}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-500">Capital invested</p>
              <p className="mt-3 text-2xl font-bold text-slate-950">{formatCurrency(investedCapital)}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-500">Estimated returns</p>
              <p className="mt-3 text-2xl font-bold text-emerald-600">{formatCurrency(estimatedReturns)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionHeading
            eyebrow="Allocation"
            title="Current portfolio mix"
            description="Explain diversification clearly with a clean allocation chart."
          />
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={portfolioAllocation} dataKey="value" nameKey="name" innerRadius={68} outerRadius={104}>
                  {portfolioAllocation.map((slice, index) => (
                    <Cell key={slice.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {portfolioAllocation.map((slice, index) => (
              <div key={slice.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: palette[index % palette.length] }}
                  />
                  <span className="font-medium text-slate-700">{slice.name}</span>
                </div>
                <span className="font-semibold text-slate-950">{formatPercent(slice.allocation)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Performance"
            title="Investment growth trajectory"
            description="This chart compares invested capital with the simulated current portfolio value over time."
          />
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={investmentPerformance}>
                <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="invested" stroke="#94a3b8" strokeWidth={3} />
                <Line type="monotone" dataKey="current" stroke="#2563eb" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionHeading
              eyebrow="Guidance"
              title="Planner notes"
              description="Short, useful guidance keeps the screen informative without becoming cluttered."
            />
            <div className="mt-5 space-y-3">
              {investmentTips.map((tip) => (
                <div key={tip} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  {tip}
                </div>
              ))}
            </div>
          </Card>

          <EmptyState
            icon={BrainCircuit}
            title="No AI watchlist connected yet"
            description="This frontend is ready for future market feeds, recommendation engines, and brokerage APIs when backend services are introduced."
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {investments.map((investment) => (
          <InvestmentCard key={investment.id} investment={investment} />
        ))}
      </div>
    </div>
  );
}
