"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { mockBanks } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"
import { Send, AlertTriangle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

export default function TransferFundsPage() {
  const [formData, setFormData] = useState({
    sourceBank: "",
    receiverBank: "",
    receiverEmail: "",
    amount: ""
  })
  const [fraudRisk, setFraudRisk] = useState<number | null>(null)
  const [riskReason, setRiskReason] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)

  const calculateFraudRisk = (amount: number) => {
    // Mock fraud risk calculation
    let risk = 0.1
    let reason = ""

    if (amount > 5000) {
      risk = 0.75
      reason = "High transaction amount detected"
    } else if (amount > 1000) {
      risk = 0.35
      reason = "Moderate transaction amount"
    } else {
      risk = 0.1
      reason = "Low risk transaction"
    }

    // Additional checks
    if (!formData.receiverEmail.includes("@")) {
      risk = Math.min(risk + 0.2, 1.0)
      reason += " • Invalid receiver email format"
    }

    return { risk, reason }
  }

  const handleAmountChange = (value: string) => {
    setFormData({ ...formData, amount: value })
    const amount = parseFloat(value)
    if (!isNaN(amount) && amount > 0) {
      const { risk, reason } = calculateFraudRisk(amount)
      setFraudRisk(risk)
      setRiskReason(reason)
    } else {
      setFraudRisk(null)
      setRiskReason("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))

    setIsSubmitting(false)
    setShowReceipt(true)
    toast.success("Transfer initiated successfully")
  }

  const isHighRisk = (fraudRisk || 0) > 0.7
  const isMediumRisk = (fraudRisk || 0) > 0.4 && (fraudRisk || 0) <= 0.7

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Transfer Funds</h1>
        <p className="text-muted-foreground mt-1">
          Send money securely with fraud detection
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transfer Details</CardTitle>
          <CardDescription>Fill in the details to initiate a transfer</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="sourceBank">Source Bank</Label>
              <Select
                value={formData.sourceBank}
                onValueChange={(value) => setFormData({ ...formData, sourceBank: value })}
                required
              >
                <SelectTrigger id="sourceBank">
                  <SelectValue placeholder="Select source bank" />
                </SelectTrigger>
                <SelectContent>
                  {mockBanks.map(bank => (
                    <SelectItem key={bank.id} value={bank.id}>
                      {bank.name} - {formatCurrency(bank.balance)} available
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="receiverEmail">Receiver Email</Label>
              <Input
                id="receiverEmail"
                type="email"
                placeholder="receiver@example.com"
                value={formData.receiverEmail}
                onChange={(e) => setFormData({ ...formData, receiverEmail: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                required
              />
            </div>

            {/* Fraud Risk Indicator */}
            {fraudRisk !== null && (
              <Card className={isHighRisk ? "border-red-500" : isMediumRisk ? "border-yellow-500" : "border-green-500"}>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Predicted Fraud Risk Score</Label>
                      <Badge variant={isHighRisk ? "destructive" : isMediumRisk ? "secondary" : "default"}>
                        {(fraudRisk * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    {isHighRisk && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>High Risk Detected:</strong> {riskReason}
                        </AlertDescription>
                      </Alert>
                    )}
                    {isMediumRisk && (
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Moderate Risk:</strong> {riskReason}
                        </AlertDescription>
                      </Alert>
                    )}
                    {!isHighRisk && !isMediumRisk && (
                      <Alert className="border-green-500 bg-green-50">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          <strong>Low Risk:</strong> Transaction appears safe
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || !formData.sourceBank || !formData.receiverEmail || !formData.amount}
              className="w-full"
              size="lg"
            >
              {isSubmitting ? (
                "Processing..."
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Initiate Transfer
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Transfer Successful
            </DialogTitle>
            <DialogDescription>
              Your transfer has been initiated
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Amount</Label>
                <p className="font-bold text-lg">{formatCurrency(parseFloat(formData.amount) || 0)}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">To</Label>
                <p className="font-medium">{formData.receiverEmail}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Transaction ID</Label>
                <p className="font-mono text-sm">TXN-{Date.now()}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Badge>Processing</Badge>
              </div>
            </div>
            <Button onClick={() => setShowReceipt(false)} className="w-full">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
