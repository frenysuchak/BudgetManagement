import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { classNames } from '../../lib/utils';
import EmptyState from './EmptyState';
import LoadingPanel from './LoadingPanel';

export default function DataTable({
  columns,
  rows,
  loading,
  sortBy,
  sortOrder,
  onSort,
  page,
  totalPages,
  onPageChange,
  emptyTitle,
  emptyDescription,
  emptyIcon,
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50/90">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 ${
                    column.align === 'right' ? 'text-right' : ''
                  }`}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort?.(column.key)}
                      className="inline-flex items-center gap-2 text-left"
                    >
                      {column.label}
                      <ArrowUpDown
                        className={classNames(
                          'h-3.5 w-3.5',
                          sortBy === column.key ? 'text-brand-600' : 'text-slate-400',
                        )}
                      />
                      {sortBy === column.key ? (
                        <span className="text-[10px] text-brand-600">
                          {sortOrder === 'asc' ? 'ASC' : 'DESC'}
                        </span>
                      ) : null}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8">
                  <LoadingPanel lines={4} />
                </td>
              </tr>
            ) : rows.length ? (
              rows.map((row) => (
                <tr key={row.id ?? row._id} className="hover:bg-slate-50/80">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-5 py-4 text-sm text-slate-700 ${
                        column.align === 'right' ? 'text-right' : ''
                      }`}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8">
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 px-5 py-4">
        <p className="text-sm text-slate-500">
          Page {page} of {Math.max(totalPages, 1)}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange?.(page - 1)}
            disabled={page <= 1}
            className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onPageChange?.(page + 1)}
            disabled={page >= totalPages}
            className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
