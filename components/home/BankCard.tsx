"use client"

import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import { CreditCard, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface Bank {
  id: string
  name: string
  accountNumber: string
  balance: number
  type: string
  color: string
}

interface BankCardProps {
  bank: Bank
}

export function BankCard({ bank }: BankCardProps) {
  const [showBalance, setShowBalance] = useState(true)

  return (
    <Card className={cn("relative overflow-hidden border-0 text-white", `bg-gradient-to-br ${bank.color}`)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm opacity-90">{bank.name}</p>
            <p className="text-xs opacity-75 mt-1">{bank.type}</p>
          </div>
          <CreditCard className="h-8 w-8 opacity-50" />
        </div>
        
        <div className="mb-4">
          <p className="text-xs opacity-75 mb-1">Account Number</p>
          <p className="text-lg font-mono">{bank.accountNumber}</p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-75 mb-1">Balance</p>
            <p className="text-2xl font-bold">
              {showBalance ? formatCurrency(bank.balance) : "••••••"}
            </p>
          </div>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {showBalance ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

