import { useDeferredValue } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';

const typeVariants = {
  income: 'success',
  expense: 'danger',
  transfer: 'info',
};

export default function TransactionTable({
  transactions,
  title = 'Transactions',
  description,
  searchValue = '',
  onSearchChange,
  categoryValue = 'all',
  onCategoryChange,
  typeValue = 'all',
  onTypeChange,
  categories,
  maxRows,
  showControls = true,
}) {
  const deferredSearch = useDeferredValue(searchValue);
  const categoryOptions =
    categories ??
    [...new Set(transactions.map((transaction) => transaction.category).filter(Boolean))].sort();

  const filtered = transactions.filter((transaction) => {
    const matchesSearch =
      !deferredSearch ||
      transaction.title.toLowerCase().includes(deferredSearch.toLowerCase()) ||
      transaction.category.toLowerCase().includes(deferredSearch.toLowerCase());
    const matchesCategory =
      categoryValue === 'all' || transaction.category.toLowerCase() === categoryValue.toLowerCase();
    const matchesType = typeValue === 'all' || transaction.type === typeValue;
    return matchesSearch && matchesCategory && matchesType;
  });

  const visibleRows = typeof maxRows === 'number' ? filtered.slice(0, maxRows) : filtered;

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-950">{title}</h3>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>

        {showControls ? (
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder="Search transactions"
                className="h-11 rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white"
              />
            </label>
            <div className="flex gap-3">
              <label className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={categoryValue}
                  onChange={(event) => onCategoryChange?.(event.target.value)}
                  className="h-11 rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-8 text-sm text-slate-900 focus:border-brand-500 focus:bg-white"
                >
                  <option value="all">All categories</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <select
                value={typeValue}
                onChange={(event) => onTypeChange?.(event.target.value)}
                className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 focus:border-brand-500 focus:bg-white"
              >
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
          </div>
        ) : null}
      </div>

      {visibleRows.length ? (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-slate-200 md:block">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-5 py-4">Transaction</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {visibleRows.map((transaction) => (
                  <tr key={transaction.id} className="text-sm text-slate-600">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-950">{transaction.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{transaction.note || 'No note added'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="neutral">{transaction.category}</Badge>
                    </td>
                    <td className="px-5 py-4">{formatDate(transaction.date)}</td>
                    <td className="px-5 py-4">
                      <Badge variant={typeVariants[transaction.type] ?? 'info'}>{transaction.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold">
                      <span className={transaction.type === 'income' ? 'text-emerald-600' : 'text-slate-950'}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            {visibleRows.map((transaction) => (
              <div key={transaction.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{transaction.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(transaction.date)}</p>
                  </div>
                  <p className={`font-semibold ${transaction.type === 'income' ? 'text-emerald-600' : 'text-slate-950'}`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="neutral">{transaction.category}</Badge>
                  <Badge variant={typeVariants[transaction.type] ?? 'info'}>{transaction.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={Search}
            title="No transactions found"
            description="Try another keyword or clear the active filters to bring transactions back into view."
          />
        </div>
      )}
    </Card>
  );
}
