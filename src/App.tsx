import { useState, type ReactNode } from 'react'
import { create } from 'zustand'
import {
  BarChart3,
  CreditCard,
  Eye,
  Pencil,
  PieChart as PieIcon,
  Plus,
  Shield,
  Trash2,
  Wallet,
} from 'lucide-react'
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type Role = 'Admin' | 'Viewer'
type View = 'Dashboard' | 'Transactions' | 'Insights'
type TransactionType = 'Income' | 'Expense'
type Category = 'Food' | 'Rent' | 'Salary' | 'Entertainment'

type Transaction = {
  id: string
  date: string
  amount: number
  category: Category
  type: TransactionType
  note: string
}

type FinanceState = {
  role: Role
  view: View
  transactions: Transaction[]
  setRole: (role: Role) => void
  setView: (view: View) => void
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void
  updateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void
  deleteTransaction: (id: string) => void
}

const mockTransactions: Transaction[] = [
  { id: 't1', date: '2026-04-01', amount: 4200, category: 'Salary', type: 'Income', note: 'Monthly salary' },
  { id: 't2', date: '2026-04-02', amount: 120, category: 'Food', type: 'Expense', note: 'Groceries' },
  { id: 't3', date: '2026-04-03', amount: 1400, category: 'Rent', type: 'Expense', note: 'April rent' },
  { id: 't4', date: '2026-04-05', amount: 80, category: 'Entertainment', type: 'Expense', note: 'Movie night' },
  { id: 't5', date: '2026-04-09', amount: 65, category: 'Food', type: 'Expense', note: 'Dinner' },
  { id: 't6', date: '2026-04-12', amount: 500, category: 'Salary', type: 'Income', note: 'Freelance payment' },
  { id: 't7', date: '2026-04-14', amount: 60, category: 'Entertainment', type: 'Expense', note: 'Streaming annual plan' },
  { id: 't8', date: '2026-04-17', amount: 95, category: 'Food', type: 'Expense', note: 'Weekend brunch' },
]

const useFinanceStore = create<FinanceState>((set) => ({
  role: 'Admin',
  view: 'Dashboard',
  transactions: mockTransactions,
  setRole: (role) => set({ role }),
  setView: (view) => set({ view }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [
        {
          ...transaction,
          id: `t${Date.now()}`,
        },
        ...state.transactions,
      ],
    })),
  updateTransaction: (id, transaction) =>
    set((state) => ({
      transactions: state.transactions.map((tx) => (tx.id === id ? { id, ...transaction } : tx)),
    })),
  deleteTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((tx) => tx.id !== id),
    })),
}))

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function App() {
  const { role, view, setRole, setView, transactions, addTransaction, updateTransaction, deleteTransaction } =
    useFinanceStore()

  const now = new Date('2026-04-20')
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const inMonth = transactions.filter((tx) => new Date(tx.date) >= monthStart)
  const income = inMonth.filter((tx) => tx.type === 'Income').reduce((sum, tx) => sum + tx.amount, 0)
  const expenses = inMonth.filter((tx) => tx.type === 'Expense').reduce((sum, tx) => sum + tx.amount, 0)
  const totalBalance = transactions.reduce(
    (sum, tx) => sum + (tx.type === 'Income' ? tx.amount : -tx.amount),
    0,
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="w-full border-b border-slate-200 bg-white p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
          <div className="mb-6 flex items-center gap-2">
            <Wallet className="text-indigo-600" />
            <h1 className="text-xl font-semibold text-slate-900">Personal Finance</h1>
          </div>
          <nav className="mb-8 flex flex-row gap-2 lg:flex-col">
            {(['Dashboard', 'Transactions', 'Insights'] as const).map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                  view === item
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Role Switcher</p>
            <div className="flex gap-2">
              {(['Admin', 'Viewer'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
                    role === r ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {view === 'Dashboard' && (
            <DashboardView
              totalBalance={totalBalance}
              monthlyIncome={income}
              monthlyExpenses={expenses}
              transactions={transactions}
            />
          )}
          {view === 'Transactions' && (
            <TransactionsView
              role={role}
              transactions={transactions}
              onAddTransaction={addTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          )}
          {view === 'Insights' && <InsightsView transactions={transactions} />}
        </main>
      </div>
    </div>
  )
}

function DashboardView({
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  transactions,
}: {
  totalBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  transactions: Transaction[]
}) {
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date))
  let running = 0
  const trend = sorted.map((tx) => {
    running += tx.type === 'Income' ? tx.amount : -tx.amount
    return { date: tx.date.slice(5), balance: running }
  })

  const spendByCategory = (['Food', 'Rent', 'Entertainment'] as const).map((category) => ({
    category,
    value: transactions
      .filter((tx) => tx.type === 'Expense' && tx.category === category)
      .reduce((sum, tx) => sum + tx.amount, 0),
  }))

  const chartColors = ['#4f46e5', '#6366f1', '#a5b4fc']

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard title="Total Balance" value={currency.format(totalBalance)} icon={<Wallet size={18} />} />
        <SummaryCard title="Monthly Income" value={currency.format(monthlyIncome)} icon={<CreditCard size={18} />} />
        <SummaryCard title="Monthly Expenses" value={currency.format(monthlyExpenses)} icon={<BarChart3 size={18} />} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Balance Trend</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <XAxis dataKey="date" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip formatter={(value) => currency.format(Number(value))} />
                <Line type="monotone" dataKey="balance" stroke="#4f46e5" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Spending by Category</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={spendByCategory} dataKey="value" nameKey="category" innerRadius={60} outerRadius={90}>
                  {spendByCategory.map((entry, index) => (
                    <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => currency.format(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  )
}

const initialFormState: Omit<Transaction, 'id'> = {
  date: '2026-04-20',
  amount: 0,
  category: 'Food',
  type: 'Expense',
  note: '',
}

function TransactionsView({
  role,
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}: {
  role: Role
  transactions: Transaction[]
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void
  onUpdateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void
  onDeleteTransaction: (id: string) => void
}) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | TransactionType>('All')
  const [categoryFilter, setCategoryFilter] = useState<'All' | Category>('All')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<Omit<Transaction, 'id'>>(initialFormState)

  const filtered = transactions
    .filter((tx) => (typeFilter === 'All' ? true : tx.type === typeFilter))
    .filter((tx) => (categoryFilter === 'All' ? true : tx.category === categoryFilter))
    .filter((tx) => {
      const q = search.toLowerCase()
      return tx.category.toLowerCase().includes(q) || tx.note.toLowerCase().includes(q) || tx.date.includes(q)
    })
    .sort((a, b) => {
      const value = sortBy === 'date' ? a.date.localeCompare(b.date) : a.amount - b.amount
      return sortDir === 'asc' ? value : -value
    })

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Transactions</h2>
        {role === 'Admin' ? (
          <button
            onClick={() => {
              setEditingId(null)
              setFormState(initialFormState)
              setIsFormOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
          >
            <Plus size={16} />
            Add Transaction
          </button>
        ) : (
          <button
            className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-md bg-slate-200 px-3 py-2 text-sm font-medium text-slate-500"
            title="Read-only access"
          >
            <Eye size={16} />
            Add Transaction
          </button>
        )}
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by note, category, or date..."
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'All' | TransactionType)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Types</option>
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | Category)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          <option value="Food">Food</option>
          <option value="Rent">Rent</option>
          <option value="Salary">Salary</option>
          <option value="Entertainment">Entertainment</option>
        </select>
        <button
          onClick={() => {
            setSortBy((prev) => (prev === 'date' ? 'amount' : 'date'))
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
          }}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
        >
          Sort: {sortBy} ({sortDir})
        </button>
      </div>

      {isFormOpen && role === 'Admin' && (
        <TransactionForm
          title={editingId ? 'Edit Transaction' : 'Add Transaction'}
          formState={formState}
          onClose={() => setIsFormOpen(false)}
          onChange={setFormState}
          onSubmit={() => {
            if (formState.amount <= 0 || formState.note.trim().length === 0) {
              return
            }
            if (editingId) {
              onUpdateTransaction(editingId, formState)
            } else {
              onAddTransaction(formState)
            }
            setIsFormOpen(false)
            setEditingId(null)
            setFormState(initialFormState)
          }}
        />
      )}

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Note</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => (
                  <tr key={tx.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{tx.date}</td>
                    <td className="px-4 py-3">{tx.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          tx.type === 'Income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{currency.format(tx.amount)}</td>
                    <td className="px-4 py-3">{tx.note}</td>
                    <td className="px-4 py-3">
                      {role === 'Admin' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingId(tx.id)
                              setFormState({
                                date: tx.date,
                                amount: tx.amount,
                                category: tx.category,
                                type: tx.type,
                                note: tx.note,
                              })
                              setIsFormOpen(true)
                            }}
                            className="rounded-md bg-slate-200 p-2 text-slate-700 hover:bg-slate-300"
                            title="Edit transaction"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="rounded-md bg-rose-100 p-2 text-rose-700 hover:bg-rose-200"
                            title="Delete transaction"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-xs text-slate-500" title="Read-only access">
                          <Shield size={14} />
                          Read-only access
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function InsightsView({ transactions }: { transactions: Transaction[] }) {
  const spending = transactions.filter((tx) => tx.type === 'Expense')
  const byCategory = spending.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount
    return acc
  }, {})
  const highest = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]
  const foodBudget = 400
  const foodSpent = byCategory.Food || 0
  const foodPercent = Math.min(Math.round((foodSpent / foodBudget) * 100), 100)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <PieIcon size={18} className="text-indigo-600" />
          Highest Spending Category
        </h2>
        <p className="text-slate-700">
          {highest ? `${highest[0]} (${currency.format(highest[1])})` : 'No expenses recorded yet.'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">Budget Status</h2>
        <p className="mb-3 text-slate-700">
          You have spent {foodPercent}% of your food budget ({currency.format(foodSpent)} of{' '}
          {currency.format(foodBudget)}).
        </p>
        <div className="h-3 rounded-full bg-slate-200">
          <div
            className={`h-3 rounded-full ${foodPercent > 85 ? 'bg-rose-500' : 'bg-indigo-500'}`}
            style={{ width: `${foodPercent}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ title, value, icon }: { title: string; value: string; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 inline-flex rounded-md bg-indigo-50 p-2 text-indigo-600">{icon}</div>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function TransactionForm({
  title,
  formState,
  onChange,
  onSubmit,
  onClose,
}: {
  title: string
  formState: Omit<Transaction, 'id'>
  onChange: (next: Omit<Transaction, 'id'>) => void
  onSubmit: () => void
  onClose: () => void
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <button onClick={onClose} className="text-sm text-slate-500 hover:text-slate-700">
          Cancel
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <input
          type="date"
          value={formState.date}
          onChange={(e) => onChange({ ...formState, date: e.target.value })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          value={formState.amount}
          onChange={(e) => onChange({ ...formState, amount: Number(e.target.value) })}
          placeholder="Amount"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={formState.type}
          onChange={(e) => onChange({ ...formState, type: e.target.value as TransactionType })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>
        <select
          value={formState.category}
          onChange={(e) => onChange({ ...formState, category: e.target.value as Category })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="Food">Food</option>
          <option value="Rent">Rent</option>
          <option value="Salary">Salary</option>
          <option value="Entertainment">Entertainment</option>
        </select>
      </div>

      <input
        value={formState.note}
        onChange={(e) => onChange({ ...formState, note: e.target.value })}
        placeholder="Note"
        className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />

      <button
        onClick={onSubmit}
        className="mt-4 inline-flex rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
      >
        Save Transaction
      </button>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h3 className="text-lg font-semibold text-slate-800">No transactions found</h3>
      <p className="mt-2 text-sm text-slate-500">Try changing your filters or search query.</p>
    </div>
  )
}

export default App
