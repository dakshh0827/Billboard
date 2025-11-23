'use client'

import CalendarWithSummary from '@/components/Calendar'

export default function CalendarPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-semibold mb-4">Calendar Overview</h1>
      <CalendarWithSummary />
    </div>
  )
}
