"use client"

import { useAuth } from "@/context/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { mockBanks, mockTransactions } from "@/lib/mockData"
import { DoughnutChart } from "@/components/charts/DoughnutChart"
import { RecentTransactions } from "@/components/home/RecentTransactions"
import { UserProfileCard } from "@/components/home/UserProfileCard"
import { BankCard } from "@/components/home/BankCard"
import { Wallet, TrendingUp, TrendingDown, CreditCard } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

export default function HomePage() {
  const { user, loading } = useAuth()

  const totalBalance = mockBanks.reduce((sum, bank) => sum + bank.balance, 0)
  const userName = user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "User"

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        <p className="text-muted-foreground mt-1">
          Here's your financial overview
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {mockBanks.length} accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bank Accounts</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockBanks.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$4,200.00</div>
            <p className="text-xs text-muted-foreground mt-1">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">$1,890.00</div>
            <p className="text-xs text-muted-foreground mt-1">
              -5% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts and Transactions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bank Cards */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Bank Accounts</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockBanks.map((bank) => (
                <BankCard key={bank.id} bank={bank} />
              ))}
            </div>
          </div>

          {/* Doughnut Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>Your expenses breakdown this month</CardDescription>
            </CardHeader>
            <CardContent>
              <DoughnutChart />
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest financial activity</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentTransactions transactions={mockTransactions.slice(0, 5)} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Profile Card */}
        <div className="space-y-6">
          <UserProfileCard user={user} />
        </div>
      </div>
    </div>
  )
}

