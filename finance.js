import { clampPercentage, monthLabel, sumBy } from './utils';

export function getTotalBalance(accounts) {
  return sumBy(accounts, (account) => account.balance);
}

export function getMonthlyExpenses(transactions) {
  const latestMonth = getLatestTransactionMonth(transactions);
  return sumBy(
    transactions.filter(
      (transaction) =>
        transaction.type === 'expense' && isSameMonth(transaction.date, latestMonth),
    ),
    (transaction) => transaction.amount,
  );
}

export function getMonthlyIncome(transactions) {
  const latestMonth = getLatestTransactionMonth(transactions);
  return sumBy(
    transactions.filter(
      (transaction) =>
        transaction.type === 'income' && isSameMonth(transaction.date, latestMonth),
    ),
    (transaction) => transaction.amount,
  );
}

export function getSavingsProgress(goals) {
  if (!goals.length) {
    return 0;
  }

  const total = sumBy(goals, (goal) => getGoalProgress(goal));
  return total / goals.length;
}

export function getGoalProgress(goal) {
  return clampPercentage((goal.currentAmount / goal.targetAmount) * 100);
}

export function getInvestmentReturn(investment) {
  return investment.currentValue - investment.amountInvested;
}

export function getTotalInvestmentReturns(investments) {
  return sumBy(investments, (investment) => getInvestmentReturn(investment));
}

export function getBudgetPerformance(budgets, transactions) {
  return budgets.map((budget) => {
    const spent = sumBy(
      transactions.filter(
        (transaction) =>
          transaction.type === 'expense' &&
          transaction.category === budget.category &&
          isSameMonth(transaction.date, getLatestTransactionMonth(transactions)),
      ),
      (transaction) => transaction.amount,
    );
    const usage = clampPercentage((spent / budget.planned) * 100);
    const status = usage > 100 ? 'overspent' : usage >= budget.alertThreshold ? 'warning' : 'healthy';

    return {
      ...budget,
      spent,
      usage,
      status,
      remaining: budget.planned - spent,
    };
  });
}

export function getSpendingTrend(transactions, months = 6) {
  const latestMonth = getLatestTransactionMonth(transactions);
  const labels = [];

  for (let index = months - 1; index >= 0; index -= 1) {
    const date = new Date(latestMonth);
    date.setMonth(date.getMonth() - index);
    labels.push(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  return labels.map((date) => {
    const expenses = sumBy(
      transactions.filter(
        (transaction) =>
          transaction.type === 'expense' && isSameMonth(transaction.date, date),
      ),
      (transaction) => transaction.amount,
    );
    const income = sumBy(
      transactions.filter(
        (transaction) =>
          transaction.type === 'income' && isSameMonth(transaction.date, date),
      ),
      (transaction) => transaction.amount,
    );

    return {
      month: monthLabel(date),
      income,
      expenses,
      savings: Math.max(0, income - expenses),
    };
  });
}

export function getCategoryBreakdown(transactions) {
  const latestMonth = getLatestTransactionMonth(transactions);
  const expenses = transactions.filter(
    (transaction) =>
      transaction.type === 'expense' && isSameMonth(transaction.date, latestMonth),
  );
  const grouped = expenses.reduce((accumulator, transaction) => {
    accumulator[transaction.category] = (accumulator[transaction.category] || 0) + transaction.amount;
    return accumulator;
  }, {});

  return Object.entries(grouped)
    .map(([category, value]) => ({
      category,
      value,
    }))
    .sort((left, right) => right.value - left.value);
}

export function getWalletActivity(accounts, transactions) {
  const latestMonth = getLatestTransactionMonth(transactions);

  return accounts.map((account) => {
    const related = transactions.filter((transaction) => transaction.accountId === account.id);
    const inflow = sumBy(
      related.filter(
        (transaction) =>
          transaction.type === 'income' && isSameMonth(transaction.date, latestMonth),
      ),
      (transaction) => transaction.amount,
    );
    const outflow = sumBy(
      related.filter(
        (transaction) =>
          transaction.type === 'expense' && isSameMonth(transaction.date, latestMonth),
      ),
      (transaction) => transaction.amount,
    );

    return {
      ...account,
      inflow,
      outflow,
    };
  });
}

export function getPortfolioAllocation(investments) {
  const total = sumBy(investments, (investment) => investment.currentValue) || 1;

  return investments.map((investment) => ({
    name: investment.name,
    value: investment.currentValue,
    allocation: clampPercentage((investment.currentValue / total) * 100),
  }));
}

export function getInvestmentPerformance(investments) {
  const totalInvested = sumBy(investments, (investment) => investment.amountInvested);
  const totalCurrent = sumBy(investments, (investment) => investment.currentValue);
  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];

  return months.map((month, index) => {
    const progress = 0.74 + index * 0.05;
    return {
      month,
      invested: Math.round(totalInvested * progress),
      current: Math.round(totalCurrent * (progress + 0.04)),
    };
  });
}

export function getNotifications({ accounts, budgets, goals, transactions }) {
  const notifications = [];
  const budgetPerformance = getBudgetPerformance(budgets, transactions);
  const lowBalanceAccount = accounts.find((account) => account.balance < 3000);
  const overspentBudget = budgetPerformance.find((budget) => budget.status === 'overspent');
  const goalDueSoon = goals.find((goal) => getGoalProgress(goal) < 85 && daysRemaining(goal.dueDate) <= 45);

  if (overspentBudget) {
    notifications.push({
      id: `budget-${overspentBudget.id}`,
      tone: 'warning',
      title: `${overspentBudget.category} budget exceeded`,
      message: `You've crossed the target by ${Math.abs(overspentBudget.remaining).toFixed(0)} this month.`,
    });
  }

  if (lowBalanceAccount) {
    notifications.push({
      id: `wallet-${lowBalanceAccount.id}`,
      tone: 'info',
      title: `${lowBalanceAccount.name} is running low`,
      message: 'Consider topping it up before your upcoming subscriptions are due.',
    });
  }

  if (goalDueSoon) {
    notifications.push({
      id: `goal-${goalDueSoon.id}`,
      tone: 'success',
      title: `${goalDueSoon.title} is within reach`,
      message: 'A small extra contribution this month will help you stay on track.',
    });
  }

  return notifications;
}

export function getRecentTransactions(transactions, limit = 6) {
  return [...transactions]
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .slice(0, limit);
}

function getLatestTransactionMonth(transactions) {
  const latest = [...transactions].sort((left, right) => new Date(right.date) - new Date(left.date))[0];
  const date = latest ? new Date(latest.date) : new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isSameMonth(left, right) {
  const leftDate = new Date(left);
  const rightDate = new Date(right);
  return (
    leftDate.getFullYear() === rightDate.getFullYear() &&
    leftDate.getMonth() === rightDate.getMonth()
  );
}

function daysRemaining(value) {
  const now = new Date();
  const target = new Date(value);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
