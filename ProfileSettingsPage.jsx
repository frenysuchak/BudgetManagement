import { useState } from 'react';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import FormField from '../../components/ui/FormField';
import SectionHeading from '../../components/ui/SectionHeading';

export default function ProfileSettingsPage() {
  const { updateProfile, user } = useFinance();
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    location: user.location,
    plan: user.plan,
    monthlyIncome: user.monthlyIncome,
    riskProfile: user.riskProfile,
    notifications: {
      ...user.notifications,
    },
  });

  function handleChange(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleToggle(field) {
    setForm((current) => ({
      ...current,
      notifications: {
        ...current.notifications,
        [field]: !current.notifications[field],
      },
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.monthlyIncome || Number(form.monthlyIncome) <= 0) {
      nextErrors.monthlyIncome = 'Enter a valid monthly income.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    updateProfile(form);
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Profile & settings"
        title="Manage personal preferences and portal defaults"
        description="This page is organized for future account APIs, notification settings, and SmartBudgetSystem personalization options."
      />

      <div className="grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Personal details"
            title="Profile configuration"
            description="Update the user-facing profile data and finance preferences shown across the app."
          />
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <FormField
              label="Full name"
              value={form.name}
              onChange={(event) => handleChange('name', event.target.value)}
              error={errors.name}
            />
            <FormField
              label="Email address"
              type="email"
              value={form.email}
              onChange={(event) => handleChange('email', event.target.value)}
              error={errors.email}
            />
            <FormField
              label="Location"
              value={form.location}
              onChange={(event) => handleChange('location', event.target.value)}
            />
            <FormField
              label="Portal"
              value={form.plan}
              onChange={(event) => handleChange('plan', event.target.value)}
            />
            <FormField
              label="Monthly income"
              type="number"
              value={form.monthlyIncome}
              onChange={(event) => handleChange('monthlyIncome', event.target.value)}
              error={errors.monthlyIncome}
            />
            <FormField
              as="select"
              label="Risk profile"
              value={form.riskProfile}
              onChange={(event) => handleChange('riskProfile', event.target.value)}
              options={[
                { value: 'Conservative', label: 'Conservative' },
                { value: 'Balanced', label: 'Balanced' },
                { value: 'Aggressive', label: 'Aggressive' },
              ]}
            />

            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="gradient">
                Save settings
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionHeading
              eyebrow="Notifications"
              title="Preference toggles"
              description="Compact switches keep the settings page elegant and easy to navigate."
            />
            <div className="mt-6 space-y-4">
              {[
                ['budgetAlerts', 'Budget alerts'],
                ['savingsReminders', 'Savings reminders'],
                ['weeklyDigest', 'Weekly digest'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4"
                >
                  <div>
                    <p className="font-semibold text-slate-950">{label}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Enable this notification stream for the active portal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle(key)}
                    className={`relative h-8 w-14 rounded-full transition ${
                      form.notifications[key] ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${
                        form.notifications[key] ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </label>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950">Security posture</p>
                <p className="text-sm text-slate-500">Frontend profile prepared for future authentication APIs.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                2-step verification: Ready for integration
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                Session controls: UI prepared for backend
              </div>
            </div>
          </Card>

          <EmptyState
            icon={SlidersHorizontal}
            title="No external integrations connected"
            description="Payment gateways, bank APIs, and profile sync can be layered in later without changing the settings layout."
          />
        </div>
      </div>
    </div>
  );
}
