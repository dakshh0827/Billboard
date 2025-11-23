import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import LandingPageClient from '@/components/LandingPage'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  
  // If user is authenticated, redirect to dashboard
  if (session?.user) {
    redirect('/dashboard')
  }
  
  // If not authenticated, show landing page
  return <LandingPageClient />
}