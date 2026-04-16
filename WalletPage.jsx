import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CreditCard, Landmark, Plus, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import FormField from '../../components/ui/FormField';
import Modal from '../../components/ui/Modal';
import SectionHeading from '../../components/ui/SectionHeading';
import TransactionTable from '../../components/data/TransactionTable';

const walletColors = ['#2563eb', '#10b981', '#8b5cf6', '#ec4899'];

export default function WalletPage() {
  const { accounts, addFunds, totalBalance, transactions, walletActivity } = useFinance();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const [openModal, setOpenModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    accountId: accounts[0]?.id ?? '',
    amount: '',
    title: 'Wallet top-up',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.accountId) {
      nextErrors.accountId = 'Choose a wallet.';
    }

    if (!form.amount || Number(form.amount) <= 0) {
      nextErrors.amount = 'Enter a valid amount.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = addFunds(form);
    if (result.ok) {
      setOpenModal(false);
      setForm((current) => ({ ...current, amount: '', note: '' }));
      setErrors({});
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Wallet hub"
        title="Digital wallet and balance overview"
        description="Manage tracked wallets, review inflow and outflow, and keep the core cash position easy to understand."
        action={
          <Button variant="gradient" onClick={() => setOpenModal(true)}>
            <Plus className="h-4 w-4" />
            Add funds
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {walletActivity.map((account) => (
            <Card key={account.id} tone="dark" className={`bg-gradient-to-br ${account.color} p-6 text-white`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/80">{account.type}</p>
                  <h3 className="mt-2 text-2xl font-bold">{account.name}</h3>
                </div>
                <div className="rounded-2xl bg-white/15 p-3">
                  <CreditCard className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-8 text-3xl font-bold">{formatCurrency(account.balance)}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/15 p-3">
                  <p className="text-white/70">Inflow</p>
                  <p className="mt-1 font-semibold">{formatCurrency(account.inflow)}</p>
                </div>
                <div className="rounded-2xl bg-white/15 p-3">
                  <p className="text-white/70">Outflow</p>
                  <p className="mt-1 font-semibold">{formatCurrency(account.outflow)}</p>
                </div>
              </div>
              <p className="mt-5 text-sm text-white/75">{account.number}</p>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <SectionHeading
            eyebrow="Composition"
            title="Wallet allocation"
            description="See how funds are distributed across your main cash buckets."
          />
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={accounts} dataKey="balance" nameKey="name" innerRadius={72} outerRadius={102} paddingAngle={3}>
                  {accounts.map((account, index) => (
                    <Cell key={account.id} fill={walletColors[index % walletColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {accounts.map((account, index) => (
              <div key={account.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: walletColors[index % walletColors.length] }}
                  />
                  <span className="font-medium text-slate-700">{account.name}</span>
                </div>
                <span className="font-semibold text-slate-950">{formatCurrency(account.balance)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-3xl bg-slate-950 px-5 py-4 text-white">
            <p className="text-sm text-white/70">Total wallet balance</p>
            <p className="mt-2 text-3xl font-bold">{formatCurrency(totalBalance)}</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <TransactionTable
          title="Wallet transactions"
          description="Search and filter transactions that affect your tracked balances."
          transactions={transactions}
          searchValue={search}
          onSearchChange={setSearch}
          categoryValue={category}
          onCategoryChange={setCategory}
          typeValue={type}
          onTypeChange={setType}
        />

        <EmptyState
          icon={Landmark}
          title="No linked bank integrations yet"
          description="This frontend is ready for future backend integration. You can later plug in bank sync or payment APIs without redesigning the wallet UI."
        />
      </div>

      <Modal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setErrors({});
        }}
        title="Add funds to wallet"
        description="Top up any tracked wallet to reflect a new incoming balance."
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <FormField
            as="select"
            label="Wallet"
            value={form.accountId}
            onChange={(event) => setForm((current) => ({ ...current, accountId: event.target.value }))}
            error={errors.accountId}
            options={accounts.map((account) => ({ value: account.id, label: account.name }))}
          />
          <FormField
            label="Amount"
            type="number"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
            error={errors.amount}
            placeholder="Enter amount"
          />
          <FormField
            label="Title"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            placeholder="Salary credit, transfer, refund"
          />
          <FormField
            label="Date"
            type="date"
            value={form.date}
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              label="Note"
              value={form.note}
              onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
              placeholder="Optional note about the top-up"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient">
              Add funds
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
