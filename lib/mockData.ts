// lib/mockData.ts - Mock data for development

export const mockBanks = [
  {
    id: "1",
    name: "Chase Bank",
    accountNumber: "****1234",
    balance: 12500.50,
    type: "checking",
    color: "from-blue-500 to-blue-700"
  },
  {
    id: "2",
    name: "Bank of America",
    accountNumber: "****5678",
    balance: 8500.25,
    type: "savings",
    color: "from-green-500 to-green-700"
  },
  {
    id: "3",
    name: "Wells Fargo",
    accountNumber: "****9012",
    balance: 3200.00,
    type: "checking",
    color: "from-purple-500 to-purple-700"
  }
]

export const mockTransactions: Array<{
  id: string
  type: "debit" | "credit"
  amount: number
  description: string
  date: string
  category: string
  bank: string
  fraudRisk: number
}> = [
  {
    id: "1",
    type: "debit",
    amount: 250.00,
    description: "Transfer to John Doe",
    date: new Date().toISOString(),
    category: "Transfer",
    bank: "Chase Bank",
    fraudRisk: 0.15
  },
  {
    id: "2",
    type: "credit",
    amount: 1200.00,
    description: "Salary Deposit",
    date: new Date(Date.now() - 86400000).toISOString(),
    category: "Income",
    bank: "Bank of America",
    fraudRisk: 0.02
  },
  {
    id: "3",
    type: "debit",
    amount: 45.50,
    description: "Starbucks Coffee",
    date: new Date(Date.now() - 172800000).toISOString(),
    category: "Food and Drink",
    bank: "Chase Bank",
    fraudRisk: 0.05
  },
  {
    id: "4",
    type: "debit",
    amount: 1200.00,
    description: "Suspicious Transfer",
    date: new Date(Date.now() - 259200000).toISOString(),
    category: "Transfer",
    bank: "Wells Fargo",
    fraudRisk: 0.85
  }
]

export const mockChartData = {
  spending: [
    { name: "Jan", value: 2400 },
    { name: "Feb", value: 1398 },
    { name: "Mar", value: 9800 },
    { name: "Apr", value: 3908 },
    { name: "May", value: 4800 },
    { name: "Jun", value: 3800 }
  ],
  income: [
    { name: "Jan", value: 4000 },
    { name: "Feb", value: 4000 },
    { name: "Mar", value: 4000 },
    { name: "Apr", value: 4000 },
    { name: "May", value: 4000 },
    { name: "Jun", value: 4000 }
  ],
  categories: [
    { name: "Food & Drink", value: 35, color: "#8884d8" },
    { name: "Travel", value: 25, color: "#82ca9d" },
    { name: "Shopping", value: 20, color: "#ffc658" },
    { name: "Bills", value: 15, color: "#ff7300" },
    { name: "Other", value: 5, color: "#8dd1e1" }
  ],
  fraudScores: [
    { score: "0-20", count: 120 },
    { score: "21-40", count: 45 },
    { score: "41-60", count: 15 },
    { score: "61-80", count: 8 },
    { score: "81-100", count: 2 }
  ]
}

export const mockAnomalies = [
  {
    id: "1",
    type: "high_amount",
    message: "Unusual large transfer detected",
    transactionId: "4",
    severity: "high",
    timestamp: new Date().toISOString()
  },
  {
    id: "2",
    type: "unusual_time",
    message: "Transaction at unusual time",
    transactionId: "3",
    severity: "medium",
    timestamp: new Date(Date.now() - 3600000).toISOString()
  }
]

