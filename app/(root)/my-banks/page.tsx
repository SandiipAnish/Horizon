"use client"

import { useState } from "react"
import { gsap } from "gsap"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { mockBanks } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"
import { Plus, Edit, Trash2, CreditCard, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"
import { BankCard } from "@/components/home/BankCard"

export default function MyBanksPage() {
  const [banks, setBanks] = useState(mockBanks)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleAddBank = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const newBank = {
      id: Date.now().toString(),
      name: formData.get("name") as string,
      accountNumber: `****${formData.get("accountNumber")}`,
      balance: parseFloat(formData.get("balance") as string) || 0,
      type: formData.get("type") as string,
      color: "from-blue-500 to-blue-700"
    }
    setBanks([...banks, newBank])
    setIsDialogOpen(false)
    toast.success("Bank account added successfully")
  }

  const handleDeleteBank = (id: string) => {
    setBanks(banks.filter(bank => bank.id !== id))
    toast.success("Bank account deleted")
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Banks</h1>
          <p className="text-muted-foreground mt-1">
            Manage your connected bank accounts
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Bank
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Bank Account</DialogTitle>
              <DialogDescription>
                Connect a new bank account to your profile
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddBank} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Bank Name</Label>
                <Input id="name" name="name" placeholder="Chase Bank" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input id="accountNumber" name="accountNumber" placeholder="1234567890" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Account Type</Label>
                <Select name="type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="checking">Checking</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="credit">Credit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="balance">Initial Balance</Label>
                <Input id="balance" name="balance" type="number" step="0.01" placeholder="0.00" required />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Bank</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banks.map((bank) => (
          <div key={bank.id} className="relative group">
            <BankCard bank={bank} />
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                size="icon"
                variant="secondary"
                className="h-8 w-8 bg-white/20 hover:bg-white/30 text-white"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                className="h-8 w-8 bg-red-500/20 hover:bg-red-500/30 text-white"
                onClick={() => handleDeleteBank(bank.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {banks.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No bank accounts connected</p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Bank
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
