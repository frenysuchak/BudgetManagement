export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export const cn = classNames;

export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value || 0));
}

export function formatPercent(value, digits = 1) {
  return `${Number(value || 0).toFixed(digits)}%`;
}

export function formatCurrency(value) {
  return `Rs ${formatNumber(Number(value || 0).toFixed(0))}`;
}

export function formatCompactCurrency(value) {
  return `Rs ${new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Number(value || 0))}`;
}

export function formatDate(value, options = {}) {
  if (!value) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function parseCommaValues(value = '') {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function scoreToGrade(obtained, total) {
  const percentage = total ? (Number(obtained) / Number(total)) * 100 : 0;

  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

export function downloadCsv(filename, rows) {
  if (!rows?.length) return;

  const headers = Object.keys(rows[0]);
  const csvRows = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const cell = row[header] ?? '';
          return `"${String(cell).replace(/"/g, '""')}"`;
        })
        .join(','),
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function buildQueryString(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    searchParams.set(key, value);
  });

  return searchParams.toString();
}

export function getScorePercentage(mark) {
  if (!mark?.totalMarks) return 0;
  return (Number(mark.obtainedMarks) / Number(mark.totalMarks)) * 100;
}

export function formatRole(role) {
  if (!role) return 'Guest';
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function clampPercentage(value) {
  return Math.max(0, Math.min(100, Number(value || 0)));
}

export function sumBy(items, selector) {
  return items.reduce((sum, item) => sum + Number(selector(item) || 0), 0);
}

export function averageBy(items, selector) {
  if (!items.length) return 0;
  return sumBy(items, selector) / items.length;
}

export function monthLabel(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date);
}

export function daysUntil(value) {
  const now = new Date();
  const target = new Date(value);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function generateId(prefix = 'item') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
