"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import {
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  Plus,
  AlertCircle,
  Check,
  X,
  CheckSquare,
  Square,
  Trash,
  RefreshCw,
  DollarSign,
  XCircle,
  Clock,
  Calendar,
  Timer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { showSuccess, showError } from '@/lib/toast'

interface Subscription {
  id: string
  name: string
  cost: number
  category: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
  renewalDate: Date
  isAutoRenew: boolean
  usagePercent: number
  isPaid: boolean
  description?: string
  website?: string
  createdAt: Date
  updatedAt: Date
}

interface SubscriptionsTableProps {
  subscriptions: Subscription[]
  onDelete: (id: string) => Promise<void>
  onBulkDelete?: (ids: string[]) => Promise<void>
  onRefresh?: () => Promise<void>
  onMarkAsPaid?: (id: string) => Promise<void>
  onMarkAsUnpaid?: (id: string) => Promise<void>
  onTogglePaymentStatus?: (id: string) => Promise<void>
}

const categoryColors = {
  DEVTOOLS: 'bg-blue-100 text-blue-800',
  INFRA: 'bg-green-100 text-green-800',
  PRODUCTIVITY: 'bg-purple-100 text-purple-800',
  OTHER: 'bg-gray-100 text-gray-800',
}

const categoryLabels = {
  DEVTOOLS: 'Dev Tools',
  INFRA: 'Infrastructure',
  PRODUCTIVITY: 'Productivity',
  OTHER: 'Other',
}

export function SubscriptionsTable({ 
  subscriptions, 
  onDelete, 
  onBulkDelete,
  onRefresh,
  onMarkAsPaid,
  onMarkAsUnpaid,
  onTogglePaymentStatus 
}: SubscriptionsTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'cost' | 'renewalDate'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [loadingPaymentStatus, setLoadingPaymentStatus] = useState<Set<string>>(new Set())
  const router = useRouter()

  // Helper function to get effective payment status (considering autopay)
  const getEffectivePaymentStatus = (subscription: Subscription) => {
    const now = new Date()
    const renewalDate = new Date(subscription.renewalDate)
    const isPastRenewalDate = now > renewalDate
    
    if (subscription.isAutoRenew) {
      // For auto-renew subscriptions, if they've passed the renewal date, 
      // they should have been automatically marked as paid by the API
      return subscription.isPaid
    }
    
    return subscription.isPaid
  }

  // Helper function to get days until renewal with enhanced countdown
  const getDaysUntilRenewal = (date: Date) => {
    const now = new Date()
    const renewal = new Date(date)
    const diffTime = renewal.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  // Helper function to get renewal status information
  const getRenewalStatusInfo = (subscription: Subscription) => {
    const daysUntilRenewal = getDaysUntilRenewal(subscription.renewalDate)
    const isExpiringSoon = daysUntilRenewal <= 10 && daysUntilRenewal > 0
    const isOverdue = daysUntilRenewal < 0
    const effectivelyPaid = getEffectivePaymentStatus(subscription)
    
    if (subscription.isAutoRenew) {
      if (daysUntilRenewal <= 0) {
        return {
          status: 'auto_renewed',
          label: 'Auto-renewed',
          badgeColor: 'bg-green-100 text-green-800',
          showCountdown: false,
          icon: Check
        }
      } else if (isExpiringSoon) {
        return {
          status: 'auto_renew_soon',
          label: `Auto-renews in ${daysUntilRenewal} days`,
          badgeColor: 'bg-blue-100 text-blue-800',
          showCountdown: true,
          countdownDays: daysUntilRenewal,
          icon: Timer
        }
      } else {
        return {
          status: 'auto_renew_scheduled',
          label: 'Auto-renew scheduled',
          badgeColor: 'bg-blue-100 text-blue-800',
          showCountdown: false,
          icon: Clock
        }
      }
    } else {
      // Manual payment subscriptions
      if (isOverdue && !effectivelyPaid) {
        return {
          status: 'overdue',
          label: `${Math.abs(daysUntilRenewal)} days overdue`,
          badgeColor: 'bg-red-100 text-red-800',
          showCountdown: false,
          icon: AlertCircle
        }
      } else if (isExpiringSoon && !effectivelyPaid) {
        return {
          status: 'expiring_soon',
          label: `${daysUntilRenewal} days remaining`,
          badgeColor: 'bg-yellow-100 text-yellow-800',
          showCountdown: true,
          countdownDays: daysUntilRenewal,
          icon: Timer
        }
      } else {
        return {
          status: 'normal',
          label: effectivelyPaid ? 'Current period paid' : 'Payment pending',
          badgeColor: effectivelyPaid ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800',
          showCountdown: false,
          icon: effectivelyPaid ? Check : Clock
        }
      }
    }
  }

  // Helper function to get payment status for display
  const getPaymentStatusInfo = (subscription: Subscription) => {
    const effectivelyPaid = getEffectivePaymentStatus(subscription)
    
    if (subscription.isAutoRenew) {
      return {
        status: effectivelyPaid ? 'paid_autopay' : 'scheduled_autopay',
        label: effectivelyPaid ? 'Paid via Autopay' : 'Autopay Scheduled',
        variant: 'default' as const,
        className: effectivelyPaid ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
      }
    }
    
    return {
      status: subscription.isPaid ? 'paid' : 'unpaid',
      label: subscription.isPaid ? 'Paid' : 'Unpaid',
      variant: subscription.isPaid ? ('default' as const) : ('destructive' as const),
      className: subscription.isPaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
    }
  }

  // Filter and sort subscriptions
  const filteredSubscriptions = subscriptions
    .filter(sub => {
      const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || sub.category === categoryFilter
      const effectivelyPaid = getEffectivePaymentStatus(sub)
      const matchesPaymentStatus = paymentStatusFilter === 'all' || 
        (paymentStatusFilter === 'paid' && effectivelyPaid) ||
        (paymentStatusFilter === 'unpaid' && !effectivelyPaid)
      return matchesSearch && matchesCategory && matchesPaymentStatus
    })
    .sort((a, b) => {
      const aValue = a[sortBy]
      const bValue = b[sortBy]
      
      if (sortBy === 'renewalDate') {
        const comparison = new Date(aValue as Date).getTime() - new Date(bValue as Date).getTime()
        return sortOrder === 'asc' ? comparison : -comparison
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue)
        return sortOrder === 'asc' ? comparison : -comparison
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        const comparison = aValue - bValue
        return sortOrder === 'asc' ? comparison : -comparison
      }
      
      return 0
    })

  const handleSort = (column: 'name' | 'cost' | 'renewalDate') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    
    try {
      await onDelete(deleteId)
      setSelectedIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(deleteId)
        return newSet
      })
      setDeleteId(null)
    } catch (error) {
      showError('Failed to delete subscription. Please try again.')
    }
  }

  const handleBulkDelete = async () => {
    if (!onBulkDelete || selectedIds.size === 0) return
    
    try {
      await onBulkDelete(Array.from(selectedIds))
      setSelectedIds(new Set())
      setShowBulkDeleteDialog(false)
      showSuccess(`Successfully deleted ${selectedIds.size} subscription(s)`)
    } catch (error) {
      showError('Failed to delete selected subscriptions. Please try again.')
    }
  }

  const handleRefresh = async () => {
    if (!onRefresh) return
    
    try {
      setIsRefreshing(true)
      await onRefresh()
      showSuccess('Subscriptions refreshed successfully')
    } catch (error) {
      showError('Failed to refresh subscriptions')
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleMarkAsPaidClick = async (id: string) => {
    if (!onMarkAsPaid && !onTogglePaymentStatus) return
    
    try {
      setLoadingPaymentStatus(prev => new Set(prev).add(id))
      if (onMarkAsPaid) {
        await onMarkAsPaid(id)
      } else if (onTogglePaymentStatus) {
        await onTogglePaymentStatus(id)
      }
      showSuccess('Subscription marked as paid')
    } catch (error) {
      showError('Failed to mark subscription as paid')
    } finally {
      setLoadingPaymentStatus(prev => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    }
  }

  const handleMarkAsUnpaidClick = async (id: string) => {
    if (!onMarkAsUnpaid && !onTogglePaymentStatus) return
    
    try {
      setLoadingPaymentStatus(prev => new Set(prev).add(id))
      if (onMarkAsUnpaid) {
        await onMarkAsUnpaid(id)
      } else if (onTogglePaymentStatus) {
        await onTogglePaymentStatus(id)
      }
      showSuccess('Subscription marked as unpaid')
    } catch (error) {
      showError('Failed to mark subscription as unpaid')
    } finally {
      setLoadingPaymentStatus(prev => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredSubscriptions.map(sub => sub.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const handleSelectItem = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedIds(newSelected)
  }

  const totalMonthlyCost = subscriptions.reduce((sum, sub) => sum + sub.cost, 0)
  const totalYearlyCost = totalMonthlyCost * 12
  const selectedMonthlyCost = subscriptions
    .filter(sub => selectedIds.has(sub.id))
    .reduce((sum, sub) => sum + sub.cost, 0)

  const isAllSelected = filteredSubscriptions.length > 0 && 
    filteredSubscriptions.every(sub => selectedIds.has(sub.id))
  const isIndeterminate = selectedIds.size > 0 && !isAllSelected

  // Calculate payment stats - FIXED: Only count non-auto-renew subscriptions for paid/unpaid
  const manualPaymentSubscriptions = subscriptions.filter(sub => !sub.isAutoRenew)
  const paidSubscriptions = manualPaymentSubscriptions.filter(sub => sub.isPaid).length
  const unpaidSubscriptions = manualPaymentSubscriptions.filter(sub => !sub.isPaid).length
  const unpaidMonthlyCost = manualPaymentSubscriptions
    .filter(sub => !sub.isPaid)
    .reduce((sum, sub) => sum + sub.cost, 0)

  // Calculate auto-renew stats
  const autoRenewSubscriptions = subscriptions.filter(sub => sub.isAutoRenew).length
  const expiringSoonCount = subscriptions.filter(sub => {
    const days = getDaysUntilRenewal(sub.renewalDate)
    return days <= 10 && days > 0
  }).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Subscriptions</h1>
          <p className="text-muted-foreground">
            Manage your SaaS subscriptions and track spending
          </p>
        </div>
        <div className="flex gap-2">
          {onRefresh && (
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
          <Button onClick={() => router.push('/subscriptions/add')}>
            <Plus className="mr-2 h-4 w-4" />
            Add Subscription
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Total Monthly</div>
          <div className="text-2xl font-bold">${totalMonthlyCost.toFixed(2)}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Total Yearly</div>
          <div className="text-2xl font-bold">${totalYearlyCost.toFixed(2)}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Active</div>
          <div className="text-2xl font-bold">{subscriptions.length}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Paid (Manual)</div>
          <div className="text-2xl font-bold text-green-600">{paidSubscriptions}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Unpaid (${unpaidMonthlyCost.toFixed(2)}/mo)</div>
          <div className="text-2xl font-bold text-red-600">{unpaidSubscriptions}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Auto-Renew</div>
          <div className="text-2xl font-bold text-blue-600">{autoRenewSubscriptions}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border">
          <div className="text-sm text-muted-foreground">Expiring Soon</div>
          <div className="text-2xl font-bold text-orange-600">{expiringSoonCount}</div>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-slate-800 border border-slate-600 rounded-lg p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-white">
              {selectedIds.size} subscription(s) selected
            </span>
            <span className="text-sm text-slate-200">
              Monthly cost: ${selectedMonthlyCost.toFixed(2)}
            </span>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setSelectedIds(new Set())}
              className="bg-slate-100 text-white border-slate-300 hover:bg-slate-200 hover:text-slate-800 transition-colors"
            >
              Clear Selection
            </Button>
            {onBulkDelete && (
              <Button 
                variant="destructive" 
                size="sm"
                onClick={() => setShowBulkDeleteDialog(true)}
                className="bg-red-600 hover:bg-red-700 text-white border-red-600 hover:text-red-900 hover:border-red-700 transition-colors"
              >
                <Trash className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search subscriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="DEVTOOLS">Development Tools</SelectItem>
            <SelectItem value="INFRA">Infrastructure</SelectItem>
            <SelectItem value="PRODUCTIVITY">Productivity</SelectItem>
            <SelectItem value="OTHER">Other</SelectItem>
          </SelectContent>
        </Select>
        <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by payment status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payments</SelectItem>
            <SelectItem value="paid">Paid Only</SelectItem>
            <SelectItem value="unpaid">Unpaid Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  ref={el => {
                    if (el) {
                      (el as HTMLInputElement).indeterminate = isIndeterminate
                    }
                  }}
                />
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('name')}
              >
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead>Category</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('cost')}
              >
                Cost {sortBy === 'cost' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('renewalDate')}
              >
                Renewal {sortBy === 'renewalDate' && (sortOrder === 'asc' ? '↑' : '↓')}
              </TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Payment Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubscriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="text-muted-foreground">
                    {searchTerm || categoryFilter !== 'all' || paymentStatusFilter !== 'all'
                      ? 'No subscriptions match your filters.' 
                      : 'No subscriptions found. Add your first subscription to get started.'
                    }
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredSubscriptions.map((subscription) => {
                const daysUntilRenewal = getDaysUntilRenewal(subscription.renewalDate)
                const isSelected = selectedIds.has(subscription.id)
                const isLoadingPayment = loadingPaymentStatus.has(subscription.id)
                const renewalStatusInfo = getRenewalStatusInfo(subscription)
                const paymentStatusInfo = getPaymentStatusInfo(subscription)
                const effectivelyPaid = getEffectivePaymentStatus(subscription)
                const IconComponent = renewalStatusInfo.icon
                
                return (
                  <TableRow 
                    key={subscription.id} 
                    className={isSelected ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}
                  >
                    <TableCell>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked: boolean | "indeterminate") => handleSelectItem(subscription.id, checked as boolean)}
                        className={isSelected ? 'border-white data-[state=checked]:bg-white data-[state=checked]:text-blue-600' : ''}
                      />
                    </TableCell>
                    <TableCell className={`font-medium ${isSelected ? 'text-white' : ''}`}>
                      <div className="flex items-center gap-2">
                        {subscription.name}
                        {subscription.website && (
                          <a 
                            href={subscription.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className={`hover:opacity-80 ${isSelected ? 'text-white' : 'text-muted-foreground hover:text-foreground'}`}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary" 
                        className={`${isSelected ? 'bg-white text-blue-600' : categoryColors[subscription.category]}`}
                      >
                        {categoryLabels[subscription.category]}
                      </Badge>
                    </TableCell>
                    <TableCell className={isSelected ? 'text-white' : ''}>${subscription.cost.toFixed(2)}/mo</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={isSelected ? 'text-white' : ''}>
                          {format(subscription.renewalDate, 'MMM dd, yyyy')}
                        </span>
                        <IconComponent className={`h-4 w-4 ${isSelected ? 'text-white' : ''}`} />
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${isSelected ? 'border-white text-white' : renewalStatusInfo.badgeColor}`}
                        >
                          {renewalStatusInfo.label}
                        </Badge>
                        {renewalStatusInfo.showCountdown && (
                          <div className={`flex items-center gap-1 ${isSelected ? 'text-blue-100' : 'text-muted-foreground'}`}>
                            <Calendar className="h-3 w-3" />
                            <span className="text-xs">{renewalStatusInfo.countdownDays} days</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={subscription.usagePercent} 
                          className={`w-16 ${isSelected ? '[&>div]:bg-white' : ''}`} 
                        />
                        <span className={`text-xs ${isSelected ? 'text-blue-100' : 'text-muted-foreground'}`}>{subscription.usagePercent}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={paymentStatusInfo.variant}
                          className={isSelected ? 'bg-white text-blue-600' : paymentStatusInfo.className}
                        >
                          {paymentStatusInfo.label}
                        </Badge>
                        {/* Show payment status buttons for non-autopay subscriptions */}
                        {!subscription.isAutoRenew && (onMarkAsPaid || onMarkAsUnpaid || onTogglePaymentStatus) && (
                          <div className="flex gap-1">
                            {!subscription.isPaid && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkAsPaidClick(subscription.id)}
                                disabled={isLoadingPayment}
                                className={`h-7 px-2 ${isSelected ? 'bg-white text-blue-600 hover:bg-blue-50 border-white' : ''}`}
                                title="Mark as Paid"
                              >
                                {isLoadingPayment ? (
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                ) : (
                                  <DollarSign className={`h-3 w-3 ${isSelected ? 'text-green-600' : 'text-green-500'}`} />
                                )}
                              </Button>
                            )}
                            {subscription.isPaid && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkAsUnpaidClick(subscription.id)}
                                disabled={isLoadingPayment}
                                className={`h-7 px-2 ${isSelected ? 'bg-white text-blue-600 hover:bg-blue-50 border-white' : ''}`}
                                title="Mark as Unpaid"
                              >
                                {isLoadingPayment ? (
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                ) : (
                                  <XCircle className={`h-3 w-3 ${isSelected ? 'text-red-600' : 'text-red-500'}`} />
                                )}
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            className={`h-8 w-8 p-0 ${isSelected ? 'text-white hover:bg-blue-500' : ''}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => router.push(`/subscriptions/${subscription.id}/edit`)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          {/* Show payment status options only for non-autopay subscriptions */}
                          {!subscription.isAutoRenew && (onMarkAsPaid || onMarkAsUnpaid || onTogglePaymentStatus) && (
                            <>
                              {!subscription.isPaid && (
                                <DropdownMenuItem 
                                  onClick={() => handleMarkAsPaidClick(subscription.id)}
                                  disabled={isLoadingPayment}
                                >
                                  <DollarSign className="mr-2 h-4 w-4 text-green-500" />
                                  Mark as Paid
                                </DropdownMenuItem>
                              )}
                              {subscription.isPaid && (
                                <DropdownMenuItem 
                                  onClick={() => handleMarkAsUnpaidClick(subscription.id)}
                                  disabled={isLoadingPayment}
                                >
                                  <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                  Mark as Unpaid
                                </DropdownMenuItem>
                              )}
                            </>
                          )}
                          <DropdownMenuItem 
                            onClick={() => setDeleteId(subscription.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the subscription
              and remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Selected Subscriptions</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} subscription(s)? 
              This action cannot be undone and will permanently remove all selected subscriptions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-red-600 hover:bg-red-700">
              Delete {selectedIds.size} Subscription(s)
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}