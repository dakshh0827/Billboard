import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { AppBarChart } from '@/components/AppBarChart'
import { AppAreaChart } from '@/components/AppAreaChart'
import AppPieChart from '@/components/AppPieChart'
import CategorySpendingChart from '@/components/charts/CategorySpendingChart'
import MonthlySpendingChart from '@/components/charts/MonthlySpendingChart'

const DashboardPage = async () => {
  const session = await getServerSession(authOptions)

  const userId = session?.user?.id

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-4 gap-4'>
      <div className='bg-primary-foreground p-4 rounded-lg lg:col-span-2 xl:col-span-1 2xl:col-span-2'>
        <MonthlySpendingChart 
          userId={userId} 
          className="bg-transparent border-none shadow-none"
          />
      </div>

      <div className='bg-primary-foreground p-0 rounded-lg'>
        <CategorySpendingChart 
          userId={userId} 
          className="bg-transparent border-none shadow-none" 
        />
      </div>

      <div className='bg-primary-foreground p-4 rounded-lg'>
        <AppPieChart />
      </div>

      <div className='bg-primary-foreground p-4 rounded-lg'>Test</div>

      <div className='bg-primary-foreground p-4 rounded-lg lg:col-span-2 xl:col-span-1 2xl:col-span-2'>
        <AppAreaChart />
      </div>

      <div className='bg-primary-foreground p-4 rounded-lg'>Test</div>
    </div>
  )
}

export default DashboardPage
