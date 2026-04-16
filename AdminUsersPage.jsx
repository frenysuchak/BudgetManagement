import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Clock3, Database, DollarSign, Plus, Trash2, Users } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCompactCurrency, formatDateTime, formatNumber } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import DataTable from '../../components/ui/DataTable';
import FormField from '../../components/ui/FormField';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';

const blankOption = {
  name: '',
  type: 'Mutual Fund',
  risk: 'Balanced',
  expectedAnnualReturn: '',
  minimumAmount: '',
  description: '',
};

export default function AdminUsersPage() {
  const {
    adminUsers,
    createInvestmentOption,
    deleteInvestmentOption,
    investmentOptions,
    loadAdminUsers,
    updateInvestmentOption,
  } = useFinance();
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [optionModal, setOptionModal] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [optionForm, setOptionForm] = useState(blankOption);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setLoading(true);
    loadAdminUsers().finally(() => setLoading(false));
  }, []);

  const filteredUsers = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    if (!term) return adminUsers;
    return adminUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term) ||
        String(user._id || '').toLowerCase().includes(term),
    );
  }, [adminUsers, deferredSearch]);

  const latestCreatedUsers = useMemo(
    () =>
      [...adminUsers]
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
        .slice(0, 5),
    [adminUsers],
  );

  const newestUser = latestCreatedUsers[0] ?? null;

  async function handleOptionSubmit(event) {
    event.preventDefault();

    const payload = {
      ...optionForm,
      expectedAnnualReturn: Number(optionForm.expectedAnnualReturn),
      minimumAmount: Number(optionForm.minimumAmount),
    };

    if (editingOption) {
      await updateInvestmentOption(editingOption._id, payload);
    } else {
      await createInvestmentOption(payload);
    }

    setOptionModal(false);
    setEditingOption(null);
    setOptionForm(blankOption);
  }

  const columns = [
    {
      key: 'name',
      label: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-950">{row.name}</p>
          <p className="text-sm text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: '_id',
      label: 'Mongo ID',
      render: (row) => (
        <div className="max-w-[220px]">
          <p className="truncate rounded-xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-700">
            {row._id}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
          {row.role}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'walletBalance',
      label: 'Wallet value',
      align: 'right',
      render: (row) => formatCompactCurrency(row.walletBalance),
    },
    {
      key: 'totalExpenses',
      label: 'Expenses',
      align: 'right',
      render: (row) => formatCompactCurrency(row.totalExpenses),
    },
    {
      key: 'investmentCount',
      label: 'Investments',
      align: 'right',
      render: (row) => formatNumber(row.investmentCount),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin users"
        title="Manage users and demo investment options"
        description="This page gives administrators a clean view of user activity while also controlling the educational investment products available in the app."
        actions={
          <Button
            variant="gradient"
            onClick={() => {
              setEditingOption(null);
              setOptionForm(blankOption);
              setOptionModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            New investment option
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
            Users created
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">MongoDB-backed registrations</h2>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            Every newly registered account appears here with its Mongo `_id`, creation time, and
            current wallet setup.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                <Users className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm text-slate-500">Total users</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">
                {formatNumber(adminUsers.length)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                <Database className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm text-slate-500">Newest user ID</p>
              <p className="mt-2 truncate font-mono text-sm font-semibold text-slate-950">
                {newestUser?._id || 'No users yet'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                <Clock3 className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm text-slate-500">Latest registration</p>
              <p className="mt-2 text-sm font-semibold text-slate-950">
                {newestUser ? formatDateTime(newestUser.createdAt) : 'No users yet'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Latest signups
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Recently created accounts</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
              Top 5
            </span>
          </div>
          <div className="mt-6 space-y-4">
            {latestCreatedUsers.length ? (
              latestCreatedUsers.map((user) => (
                <div
                  key={user._id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="font-semibold text-slate-950">{user.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                    </div>
                    <div className="flex flex-col gap-2 lg:items-end">
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700 shadow-sm">
                        {user.role}
                      </span>
                      <p className="text-xs text-slate-500">{formatDateTime(user.createdAt)}</p>
                    </div>
                  </div>
                  <p className="mt-3 truncate rounded-xl bg-white px-3 py-2 font-mono text-xs text-slate-700 shadow-sm">
                    {user._id}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                No user registrations found yet.
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
              User registry
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">All registered accounts</h2>
            <p className="mt-2 text-sm text-slate-500">
              Search by name, email, role, or Mongo user ID to confirm new registrations.
            </p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search users or Mongo ID"
            className="field-shell w-full max-w-sm"
          />
        </div>
        <div className="mt-6">
          <DataTable
            columns={columns}
            rows={filteredUsers}
            loading={loading}
            page={1}
            totalPages={1}
            emptyTitle="No users found"
            emptyDescription="Try a different keyword or seed the database again."
            emptyIcon={Users}
          />
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        {investmentOptions.map((option) => (
          <Card key={option._id} className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
                  <DollarSign className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-950">{option.name}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-500">{option.description}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                {option.type}
              </span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Risk</p>
                <p className="mt-2 font-semibold text-slate-950">{option.risk}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Return</p>
                <p className="mt-2 font-semibold text-slate-950">{option.expectedAnnualReturn}%</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Minimum</p>
                <p className="mt-2 font-semibold text-slate-950">
                  {formatCompactCurrency(option.minimumAmount)}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingOption(option);
                  setOptionForm({
                    name: option.name,
                    type: option.type,
                    risk: option.risk,
                    expectedAnnualReturn: option.expectedAnnualReturn,
                    minimumAmount: option.minimumAmount,
                    description: option.description,
                  });
                  setOptionModal(true);
                }}
              >
                Edit option
              </Button>
              <Button variant="danger" onClick={() => deleteInvestmentOption(option._id)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={optionModal}
        onClose={() => {
          setOptionModal(false);
          setEditingOption(null);
          setOptionForm(blankOption);
        }}
        title={editingOption ? 'Edit investment option' : 'Create investment option'}
        description="Admins can manage the educational investment products visible to client users."
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleOptionSubmit}>
          <div className="sm:col-span-2">
            <FormField
              label="Option name"
              value={optionForm.name}
              onChange={(event) => setOptionForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Bluechip Mutual Fund"
            />
          </div>
          <FormField
            label="Type"
            as="select"
            value={optionForm.type}
            onChange={(event) => setOptionForm((current) => ({ ...current, type: event.target.value }))}
            options={[
              { value: 'Mutual Fund', label: 'Mutual Fund' },
              { value: 'Fixed Deposit', label: 'Fixed Deposit' },
              { value: 'Stocks', label: 'Stocks' },
            ]}
          />
          <FormField
            label="Risk"
            as="select"
            value={optionForm.risk}
            onChange={(event) => setOptionForm((current) => ({ ...current, risk: event.target.value }))}
            options={[
              { value: 'Low', label: 'Low' },
              { value: 'Balanced', label: 'Balanced' },
              { value: 'High', label: 'High' },
            ]}
          />
          <FormField
            label="Expected return (%)"
            type="number"
            value={optionForm.expectedAnnualReturn}
            onChange={(event) =>
              setOptionForm((current) => ({ ...current, expectedAnnualReturn: event.target.value }))
            }
          />
          <FormField
            label="Minimum amount"
            type="number"
            value={optionForm.minimumAmount}
            onChange={(event) =>
              setOptionForm((current) => ({ ...current, minimumAmount: event.target.value }))
            }
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              label="Description"
              value={optionForm.description}
              onChange={(event) => setOptionForm((current) => ({ ...current, description: event.target.value }))}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOptionModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient">
              Save option
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
