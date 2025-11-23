import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Card } from '@/components/ui/card'
import CategorySpendingChart from '@/components/charts/CategorySpendingChart'
import MonthlySpendingChart from '@/components/charts/MonthlySpendingChart'
import { DashboardStats } from '@/components/DashboardStats'
import { Suggestions } from '@/components/Suggestions'
import UsageCostComparisonChart from '@/components/charts/UsageCostComparisonChart'
import { Loader2 } from 'lucide-react'

// Define the shape of the data we'll fetch from the new API
interface DashboardData {
  totalSubscriptions: number
  totalMonthlyCost: number
  totalYearlyCost: number
  upcomingRenewals: Array<{
    id: string
    name: string
    cost: number
    renewalDate: string
    isAutoRenew: boolean
  }>
  mostExpensive: { name: string, cost: number, usage: number } | null
  highestUsage: { name: string, cost: number, usage: number } | null
  highCostLowUsage: Array<{
    id: string 
    name: string
    cost: number
    usage: number
    category: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
  }>
  usageCostData: Array<{
    name: string
    cost: number
    usage: number
    category: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
  }>
}

async function fetchDashboardData(userId: string): Promise<DashboardData> {
  const apiUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/analytics/dashboard-stats?userId=${userId}`;
  
  const res = await fetch(apiUrl, { 
    cache: 'no-store', // Always get fresh data
  })

  if (!res.ok) {
    if (res.status === 401) {
        throw new Error('Unauthorized or User not found in database.');
    }
    throw new Error(`Failed to fetch dashboard data: ${res.statusText}`)
  }

  const data: DashboardData = await res.json()
  
  // Convert renewalDate strings to Date objects for the client components
  return {
    ...data,
    upcomingRenewals: data.upcomingRenewals.map(r => ({
      ...r,
      renewalDate: new Date(r.renewalDate),
    }))
  } as any
}

const DashboardPage = async () => {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id
  
  if (!userId) {
    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <Card className='p-8'>
                <p className='text-xl font-medium'>Please sign in to view your dashboard.</p>
            </Card>
        </div>
    )
  }

  let dashboardData: DashboardData | null = null;
  let dataError: string | null = null;

  try {
    // Note: process.env.NEXTAUTH_URL must be set in your .env for production/deployment
    dashboardData = await fetchDashboardData(userId);
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    dataError = error instanceof Error ? error.message : 'An unknown error occurred.';
  }

  if (dataError) {
    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <Card className='p-8 text-center bg-red-50 dark:bg-red-950 border-red-300'>
                <p className='text-lg font-medium text-red-700 dark:text-red-300'>Error Loading Dashboard</p>
                <p className='text-sm text-red-600 dark:text-red-400 mt-2'>{dataError}</p>
            </Card>
        </div>
    )
  }

  // Structure the data for components
  const statsData = {
    totalSubscriptions: dashboardData?.totalSubscriptions ?? 0,
    totalMonthlyCost: dashboardData?.totalMonthlyCost ?? 0,
    totalYearlyCost: dashboardData?.totalYearlyCost ?? 0,
    upcomingRenewals: dashboardData?.upcomingRenewals || [],
  }

  const suggestionsData = {
    mostExpensive: dashboardData?.mostExpensive ?? null,
    highestUsage: dashboardData?.highestUsage ?? null,
    highCostLowUsage: dashboardData?.highCostLowUsage || [],
  }
  
  const usageCostData = dashboardData?.usageCostData || []
  
  return (
    <div className='p-4 space-y-6'>
      
      {/* Row 1: Key Stats Cards */}
      <DashboardStats data={statsData} loading={false} />
      
      {/* Row 2: Main Charts - Monthly Spending and Category Breakdown */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {/* Monthly Spending Chart (Fetches on client) */}
        <MonthlySpendingChart 
          userId={userId} 
          className="bg-card border shadow-sm"
          />

        {/* Category Spending Chart (Fetches on client) */}
        <CategorySpendingChart 
          userId={userId} 
          className="bg-card border shadow-sm" 
        />
      </div>

      {/* Row 3: Insights and Advanced Chart */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {/* Suggestions/Recommendations */}
        <Suggestions data={suggestionsData} loading={false} />
        
        {/* Cost vs Usage Chart */}
        <UsageCostComparisonChart data={usageCostData} loading={false} />
      </div>

      {/* Removed old placeholder charts: AppPieChart, AppAreaChart, AppBarChart */}
    </div>
  )
}

export default DashboardPage