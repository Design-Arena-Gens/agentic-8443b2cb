"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

type ExpenseCategory =
  | "Housing"
  | "Groceries"
  | "Transportation"
  | "Dining"
  | "Health"
  | "Subscriptions"
  | "Other";

type PaymentMethod = "Card" | "Cash" | "Transfer";

type Expense = {
  id: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
};

const STORAGE_KEY = "expense-dashboard-data@v1";

const defaultExpenses: Expense[] = [
  {
    id: "1",
    description: "Groceries - Trader Joe's",
    category: "Groceries",
    amount: 82.45,
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Card",
  },
  {
    id: "2",
    description: "Monthly Rent",
    category: "Housing",
    amount: 1340,
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    paymentMethod: "Transfer",
  },
  {
    id: "3",
    description: "Gas & Tolls",
    category: "Transportation",
    amount: 54.9,
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Card",
  },
  {
    id: "4",
    description: "Spotify & Netflix",
    category: "Subscriptions",
    amount: 29.98,
    date: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      5,
    )
      .toISOString()
      .split("T")[0],
    paymentMethod: "Card",
  },
  {
    id: "5",
    description: "Dinner with friends",
    category: "Dining",
    amount: 64.2,
    date: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      9,
    )
      .toISOString()
      .split("T")[0],
    paymentMethod: "Card",
  },
  {
    id: "6",
    description: "Annual check-up copay",
    category: "Health",
    amount: 45,
    date: new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      18,
    )
      .toISOString()
      .split("T")[0],
    paymentMethod: "Card",
  },
];

const categories: ExpenseCategory[] = [
  "Housing",
  "Groceries",
  "Transportation",
  "Dining",
  "Health",
  "Subscriptions",
  "Other",
];

const monthlyBudgets: Record<ExpenseCategory, number> = {
  Housing: 1500,
  Groceries: 450,
  Transportation: 200,
  Dining: 220,
  Health: 120,
  Subscriptions: 80,
  Other: 150,
};

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const formatAmount = (value: number) => amountFormatter.format(value);

const calculateStartDate = (filter: string) => {
  const today = new Date();
  switch (filter) {
    case "month":
      return new Date(today.getFullYear(), today.getMonth(), 1);
    case "30days":
      return new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30);
    case "7days":
      return new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
    default:
      return null;
  }
};

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    if (typeof window === "undefined") {
      return defaultExpenses;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed: Expense[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (error) {
        console.error("Failed to parse stored expenses", error);
      }
    }

    return defaultExpenses;
  });
  const [filter, setFilter] = useState<"month" | "30days" | "7days" | "lifetime">(
    "month",
  );
  const [formState, setFormState] = useState({
    description: "",
    amount: "",
    category: categories[0],
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Card" as PaymentMethod,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const startDate = calculateStartDate(filter);
    if (!startDate) return expenses;
    return expenses.filter((expense) => new Date(expense.date) >= startDate);
  }, [expenses, filter]);

  const totals = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const monthExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return (
        expenseDate.getMonth() === currentMonth &&
        expenseDate.getFullYear() === currentYear
      );
    });

    const previousMonthExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      const prev = new Date(currentYear, currentMonth - 1, 1);
      return (
        expenseDate.getMonth() === prev.getMonth() &&
        expenseDate.getFullYear() === prev.getFullYear()
      );
    });

    const monthTotal = monthExpenses.reduce(
      (acc, expense) => acc + expense.amount,
      0,
    );
    const previousMonthTotal = previousMonthExpenses.reduce(
      (acc, expense) => acc + expense.amount,
      0,
    );
    const lifetimeTotal = expenses.reduce(
      (acc, expense) => acc + expense.amount,
      0,
    );
    const change =
      previousMonthTotal === 0
        ? 100
        : ((monthTotal - previousMonthTotal) / previousMonthTotal) * 100;

    return {
      monthTotal,
      lifetimeTotal,
      change,
      averageTransaction:
        monthExpenses.length > 0 ? monthTotal / monthExpenses.length : 0,
    };
  }, [expenses]);

  const categoryBreakdown = useMemo(() => {
    return expenses.reduce<Record<ExpenseCategory, { total: number; count: number }>>(
      (acc, expense) => {
        if (!acc[expense.category]) {
          acc[expense.category] = { total: 0, count: 0 };
        }
        acc[expense.category].total += expense.amount;
        acc[expense.category].count += 1;
        return acc;
      },
      {
        Housing: { total: 0, count: 0 },
        Groceries: { total: 0, count: 0 },
        Transportation: { total: 0, count: 0 },
        Dining: { total: 0, count: 0 },
        Health: { total: 0, count: 0 },
        Subscriptions: { total: 0, count: 0 },
        Other: { total: 0, count: 0 },
      },
    );
  }, [expenses]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(formState.amount);

    if (!formState.description.trim() || parsedAmount <= 0 || Number.isNaN(parsedAmount)) {
      return;
    }

    const nextExpense: Expense = {
      id: crypto.randomUUID(),
      description: formState.description.trim(),
      amount: parsedAmount,
      category: formState.category,
      date: formState.date,
      paymentMethod: formState.paymentMethod,
    };

    setExpenses((prev) => [nextExpense, ...prev]);
    setFormState((prev) => ({
      ...prev,
      description: "",
      amount: "",
    }));
  };

  const limit = Object.values(monthlyBudgets).reduce((acc, value) => acc + value, 0);
  const progress = Math.min(100, Math.round((totals.monthTotal / limit) * 100));

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-600 opacity-90" />
        <header className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-6 py-10 text-white sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-200">Personal Finance</p>
            <h1 className="text-4xl font-semibold tracking-tight">Expense Command Center</h1>
            <p className="mt-2 max-w-xl text-sm text-slate-200">
              Monitor spending, stay on budget, and add new transactions in seconds.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-100">
            <div className="rounded-full bg-white/10 px-3 py-1">
              {new Intl.DateTimeFormat("en-US", {
                month: "long",
                year: "numeric",
              }).format(new Date())}
            </div>
          </div>
        </header>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <p className="text-sm text-slate-500">Month to Date</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">
              {formatAmount(totals.monthTotal)}
            </p>
            <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {progress}% of ${limit.toLocaleString()} budget
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <p className="text-sm text-slate-500">Lifetime Spend</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">
              {formatAmount(totals.lifetimeTotal)}
            </p>
            <p className="mt-3 text-xs font-medium text-emerald-600">
              {totals.change >= 0 ? "+" : ""}
              {totals.change.toFixed(1)}% vs. last month
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <p className="text-sm text-slate-500">Avg. Transaction</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">
              {totals.averageTransaction > 0
                ? formatAmount(totals.averageTransaction)
                : "—"}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Across {totals.averageTransaction > 0 ? Math.round(totals.monthTotal / totals.averageTransaction) : 0} monthly entries
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900 p-6 text-slate-100 shadow-sm ring-1 ring-black/[8%]">
            <p className="text-sm text-slate-300">Spending Pace</p>
            <p className="mt-3 text-3xl font-semibold text-white">
              {progress < 80 ? "On Track" : progress < 100 ? "Tight" : "Over"}
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full bg-emerald-400 transition-all`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {progress}% of budget consumed this month.
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.4fr,1fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Recent Expenses</h2>
                <p className="text-sm text-slate-500">
                  A quick snapshot of where money is moving.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                  View
                </label>
                <select
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value as typeof filter)
                  }
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 shadow-sm focus:border-slate-400 focus:outline-none"
                >
                  <option value="7days">Last 7 days</option>
                  <option value="30days">Last 30 days</option>
                  <option value="month">This month</option>
                  <option value="lifetime">All time</option>
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {filteredExpenses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
                  No expenses recorded for this period.
                </div>
              ) : (
                filteredExpenses.slice(0, 6).map((expense) => (
                  <article
                    key={expense.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3 transition hover:border-slate-200 hover:shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{expense.description}</p>
                      <p className="text-xs text-slate-500">
                        {expense.category} · {expense.paymentMethod} ·{" "}
                        {dateFormatter.format(new Date(expense.date))}
                      </p>
                    </div>
                    <p className="text-base font-semibold text-slate-900">
                      {formatAmount(expense.amount)}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
              <h2 className="text-lg font-semibold text-slate-900">Category Breakdown</h2>
              <p className="text-sm text-slate-500">
                Budgets vs. actuals for the current month.
              </p>
              <div className="mt-6 space-y-4">
                {categories.map((category) => {
                  const current = categoryBreakdown[category].total;
                  const target = monthlyBudgets[category];
                  const pct = Math.min(100, Math.round((current / target) * 100));

                  return (
                    <div key={category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm text-slate-600">
                        <span>{category}</span>
                        <span>
                          {formatAmount(current)}{" "}
                          <span className="text-xs text-slate-400">
                            / {formatAmount(target)}
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            pct < 80
                              ? "bg-emerald-400"
                              : pct < 100
                              ? "bg-amber-400"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 p-6 text-slate-100 shadow-sm ring-1 ring-black/[8%]">
              <h2 className="text-lg font-semibold">Cashflow Insights</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                <li>
                  {progress < 90
                    ? "You're pacing under budget. Keep steady for the rest of the month."
                    : "Spending is nearing your limit—plan upcoming purchases carefully."}
                </li>
                <li>
                  Top categories:{" "}
                  {Object.entries(categoryBreakdown)
                    .sort((a, b) => b[1].total - a[1].total)
                    .slice(0, 2)
                    .map(([name]) => name)
                    .join(", ")}
                </li>
                <li>
                  Quick tip: consolidate subscriptions every quarter to prevent creeping spend.
                </li>
              </ul>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr,1fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <h2 className="text-lg font-semibold text-slate-900">Add Expense</h2>
            <p className="text-sm text-slate-500">
              Log a new transaction to keep your dashboard up to date.
            </p>
            <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              <label className="flex flex-col text-sm text-slate-600 md:col-span-2">
                Description
                <input
                  required
                  value={formState.description}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, description: event.target.value }))
                  }
                  placeholder="e.g., Brunch with friends"
                  className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
                />
              </label>

              <label className="flex flex-col text-sm text-slate-600">
                Amount
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={formState.amount}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, amount: event.target.value }))
                  }
                  placeholder="0.00"
                  className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
                />
              </label>

              <label className="flex flex-col text-sm text-slate-600">
                Category
                <select
                  value={formState.category}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      category: event.target.value as ExpenseCategory,
                    }))
                  }
                  className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col text-sm text-slate-600">
                Date
                <input
                  required
                  type="date"
                  value={formState.date}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, date: event.target.value }))
                  }
                  className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
                />
              </label>

              <label className="flex flex-col text-sm text-slate-600">
                Payment Method
                <select
                  value={formState.paymentMethod}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      paymentMethod: event.target.value as PaymentMethod,
                    }))
                  }
                  className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
                >
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </label>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[3%]">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Monthly Snapshot</h2>
              <p className="mt-2 text-4xl font-semibold text-slate-900">
                {formatAmount(totals.monthTotal)}
              </p>
              <p className="text-sm text-slate-500">tracked expenses this month</p>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Remaining budget</span>
                <span className="font-medium text-slate-900">
                  {formatAmount(limit - totals.monthTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Tracked transactions</span>
                <span className="font-medium text-slate-900">
                  {expenses.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Top category</span>
                <span className="font-medium text-slate-900">
                  {
                    Object.entries(categoryBreakdown).sort(
                      (a, b) => b[1].total - a[1].total,
                    )[0][0]
                  }
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
