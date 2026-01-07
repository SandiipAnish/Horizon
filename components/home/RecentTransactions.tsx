"use client"

import { formatCurrency, formatDateTime } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, ArrowDownLeft } from "lucide-react"

interface Transaction {
  id: string
  type: "credit" | "debit"
  amount: number
  description: string
  date: string
  category: string
  bank: string
  fraudRisk?: number
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <div className="space-y-4 max-h-[400px] overflow-y-auto">
      {transactions.map((transaction) => {
        const isCredit = transaction.type === "credit"
        const isHighRisk = (transaction.fraudRisk || 0) > 0.7
        
        return (
          <div
            key={transaction.id}
            className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  isCredit ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                }`}
              >
                {isCredit ? (
                  <ArrowDownLeft className="h-5 w-5" />
                ) : (
                  <ArrowUpRight className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="font-medium">{transaction.description}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(new Date(transaction.date)).dateOnly} • {transaction.bank}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isHighRisk && (
                <Badge variant="destructive">High Risk</Badge>
              )}
              <p
                className={`font-semibold ${
                  isCredit ? "text-green-600" : "text-red-600"
                }`}
              >
                {isCredit ? "+" : "-"}
                {formatCurrency(Math.abs(transaction.amount))}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

