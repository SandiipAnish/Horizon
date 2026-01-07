"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { mockTransactions, mockBanks } from "@/lib/mockData"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { Download, Filter, ArrowUpRight, ArrowDownLeft, Eye } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

export default function TransactionHistoryPage() {
  const [transactions] = useState(mockTransactions)
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    type: "all",
    bank: "all",
    fraud: "all"
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const filteredTransactions = transactions.filter(t => {
    if (filters.type !== "all" && t.type !== filters.type) return false
    if (filters.bank !== "all" && t.bank !== filters.bank) return false
    if (filters.fraud !== "all") {
      const isHighRisk = (t.fraudRisk || 0) > 0.7
      if (filters.fraud === "fraud" && !isHighRisk) return false
      if (filters.fraud === "non-fraud" && isHighRisk) return false
    }
    return true
  })

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage)

  const handleDownloadCSV = () => {
    const csv = [
      ["Date", "Description", "Type", "Amount", "Bank", "Fraud Risk"],
      ...filteredTransactions.map(t => [
        formatDateTime(new Date(t.date)).dateOnly,
        t.description,
        t.type,
        t.amount.toString(),
        t.bank,
        (t.fraudRisk || 0).toFixed(2)
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transactions-${new Date().toISOString()}.csv`
    a.click()
  }

  const selectedTx = transactions.find(t => t.id === selectedTransaction)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transaction History</h1>
          <p className="text-muted-foreground mt-1">
            View and filter all your transactions
          </p>
        </div>
        <Button onClick={handleDownloadCSV}>
          <Download className="mr-2 h-4 w-4" />
          Download CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="debit">Debit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bank</Label>
              <Select value={filters.bank} onValueChange={(value) => setFilters({ ...filters, bank: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Banks</SelectItem>
                  {mockBanks.map(bank => (
                    <SelectItem key={bank.id} value={bank.name}>{bank.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fraud Status</Label>
              <Select value={filters.fraud} onValueChange={(value) => setFilters({ ...filters, fraud: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="fraud">High Risk</SelectItem>
                  <SelectItem value="non-fraud">Low Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transactions ({filteredTransactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Bank</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedTransactions.map((transaction) => {
                  const isCredit = transaction.type === "credit"
                  const isHighRisk = (transaction.fraudRisk || 0) > 0.7
                  
                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDateTime(new Date(transaction.date)).dateOnly}</TableCell>
                      <TableCell className="font-medium">{transaction.description}</TableCell>
                      <TableCell>
                        <Badge variant={isCredit ? "default" : "secondary"}>
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={isCredit ? "text-green-600" : "text-red-600"}>
                        {isCredit ? "+" : "-"}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </TableCell>
                      <TableCell>{transaction.bank}</TableCell>
                      <TableCell>
                        <Badge variant={isHighRisk ? "destructive" : "default"}>
                          {(transaction.fraudRisk || 0).toFixed(2)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedTransaction(transaction.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length} transactions
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Details Drawer */}
      <Drawer open={!!selectedTransaction} onOpenChange={(open) => !open && setSelectedTransaction(null)}>
        <DrawerContent>
          {selectedTx && (
            <>
              <DrawerHeader>
                <DrawerTitle>Transaction Details</DrawerTitle>
                <DrawerDescription>
                  Complete information about this transaction
                </DrawerDescription>
              </DrawerHeader>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Description</Label>
                    <p className="font-medium">{selectedTx.description}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Amount</Label>
                    <p className={`font-bold ${selectedTx.type === "credit" ? "text-green-600" : "text-red-600"}`}>
                      {selectedTx.type === "credit" ? "+" : "-"}
                      {formatCurrency(Math.abs(selectedTx.amount))}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Date</Label>
                    <p className="font-medium">{formatDateTime(new Date(selectedTx.date)).dateTime}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Bank</Label>
                    <p className="font-medium">{selectedTx.bank}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Category</Label>
                    <p className="font-medium">{selectedTx.category}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Fraud Risk Score</Label>
                    <Badge variant={(selectedTx.fraudRisk || 0) > 0.7 ? "destructive" : "default"}>
                      {(selectedTx.fraudRisk || 0).toFixed(2)}
                    </Badge>
                  </div>
                </div>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
