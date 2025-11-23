'use client'

import { Calendar, Event as RbcEvent, View, Views } from 'react-big-calendar'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { useEffect, useState, useCallback } from 'react'
import { localizer } from '@/lib/calendar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { CalendarDays, TrendingUp, Clock, IndianRupee, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface SubscriptionEvent extends RbcEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  cost: number
  category: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
  isAutoRenew?: boolean
}

const categoryConfig = {
  DEVTOOLS: { 
    label: 'Dev Tools', 
    color: '#3b82f6', 
    textColor: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  INFRA: { 
    label: 'Infrastructure', 
    color: '#10b981', 
    textColor: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200'
  },
  PRODUCTIVITY: { 
    label: 'Productivity', 
    color: '#f59e0b', 
    textColor: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200'
  },
  OTHER: { 
    label: 'Other', 
    color: '#8b5cf6', 
    textColor: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
}

// Helper function to generate recurring events for auto-renew subscriptions
function generateRecurringEvents(subscription: any, monthsAhead: number = 12, monthsBehind: number = 12): SubscriptionEvent[] {
  const events: SubscriptionEvent[] = []
  const renewalDate = new Date(subscription.renewalDate)
  
  if (subscription.isAutoRenew) {
    // Generate events for past months
    for (let i = monthsBehind; i > 0; i--) {
      const eventDate = new Date(renewalDate)
      eventDate.setMonth(eventDate.getMonth() - i)
      
      events.push({
        id: `${subscription.id}-${eventDate.getFullYear()}-${eventDate.getMonth()}`,
        title: `${subscription.name} - ₹${subscription.cost} (Auto)`,
        start: eventDate,
        end: eventDate,
        allDay: true,
        cost: subscription.cost,
        category: subscription.category,
        isAutoRenew: true,
      })
    }
    
    // Add the current renewal date
    events.push({
      id: subscription.id,
      title: `${subscription.name} - ₹${subscription.cost} (Auto)`,
      start: renewalDate,
      end: renewalDate,
      allDay: true,
      cost: subscription.cost,
      category: subscription.category,
      isAutoRenew: true,
    })
    
    // Generate events for future months
    for (let i = 1; i <= monthsAhead; i++) {
      const eventDate = new Date(renewalDate)
      eventDate.setMonth(eventDate.getMonth() + i)
      
      events.push({
        id: `${subscription.id}-future-${eventDate.getFullYear()}-${eventDate.getMonth()}`,
        title: `${subscription.name} - ₹${subscription.cost} (Auto)`,
        start: eventDate,
        end: eventDate,
        allDay: true,
        cost: subscription.cost,
        category: subscription.category,
        isAutoRenew: true,
      })
    }
  } else {
    // Non-auto-renew subscriptions only appear once
    events.push({
      id: subscription.id,
      title: `${subscription.name} - ₹${subscription.cost}`,
      start: renewalDate,
      end: renewalDate,
      allDay: true,
      cost: subscription.cost,
      category: subscription.category,
      isAutoRenew: false,
    })
  }
  
  return events
}

export default function CalendarWithSummary() {
  const [events, setEvents] = useState<SubscriptionEvent[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [currentView, setCurrentView] = useState<View>('month')
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/subscriptions')
        const data = await res.json()
        
        // Generate all events (recurring for auto-renew, single for non-auto-renew)
        const allEvents: SubscriptionEvent[] = []
        
        data.forEach((sub: any) => {
          const recurringEvents = generateRecurringEvents(sub)
          allEvents.push(...recurringEvents)
        })
        
        setEvents(allEvents)
      } catch (error) {
        console.error('Error fetching subscriptions:', error)
      }
    }
    fetchData()
  }, [])

  const currentMonthTotal = events
    .filter((e) => {
      const now = new Date()
      return e.start.getMonth() === now.getMonth() && e.start.getFullYear() === now.getFullYear()
    })
    .reduce((acc, e) => acc + e.cost, 0)

  const nextRenewal = [...events]
    .filter(e => e.start >= new Date())
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0]

  const upcomingRenewals = [...events]
    .filter(e => e.start >= new Date())
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 3)

  const categoryTotals = events.reduce((acc, event) => {
    const month = event.start.getMonth()
    const year = event.start.getFullYear()
    const now = new Date()
    if (month === now.getMonth() && year === now.getFullYear()) {
      acc[event.category] = (acc[event.category] || 0) + event.cost
    }
    return acc
  }, {} as Record<string, number>)

  const handleNavigate = useCallback((newDate: Date) => {
    setCurrentDate(newDate)
  }, [])

  const handleViewChange = useCallback((view: View) => {
    setCurrentView(view)
  }, [])

  const navigateToday = () => {
    setCurrentDate(new Date())
  }

  const navigateBack = () => {
    const newDate = new Date(currentDate)
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() - 1)
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() - 7)
    } else if (currentView === 'day') {
      newDate.setDate(newDate.getDate() - 1)
    }
    setCurrentDate(newDate)
  }

  const navigateNext = () => {
    const newDate = new Date(currentDate)
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() + 1)
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() + 7)
    } else if (currentView === 'day') {
      newDate.setDate(newDate.getDate() + 1)
    }
    setCurrentDate(newDate)
  }

  const formatDateHeader = () => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
    }
    if (currentView === 'day') {
      options.day = 'numeric'
      options.weekday = 'long'
    } else if (currentView === 'week') {
      options.month = 'short'
    }
    return currentDate.toLocaleDateString('en-US', options)
  }

  return (
    <>
      <style jsx global>{`
        .rbc-time-gutter,
        .rbc-time-header-gutter,
        .rbc-day-slot .rbc-time-slot,
        .rbc-timeslot-group {
          display: none;
        }
        .rbc-current-time-indicator {
          display: none !important;
        }
        .rbc-show-more {
        /* Example custom styles */
        background-color: #3b82f6;
        color: white;
        border-radius: 4px;
        padding: 2px 6px;
        font-size: 12px;
        font-weight: 500;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .rbc-show-more:hover {
        background-color: #2563eb;
        color: white;
      }
      `}</style>
      <div className="w-full space-y-6">
        {/* Header Stats */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-6">
            <CardContent>
              <div className="flex items-center space-x-2">
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">This Month</p>
                  <p className="text-2xl font-bold">₹{currentMonthTotal.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="p-6">
            <CardContent>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Next Renewal</p>
                  <p className="text-2xl font-bold">
                    {nextRenewal ? `₹${nextRenewal.cost}` : 'None'}
                  </p>
                  {nextRenewal && (
                    <p className="text-xs text-muted-foreground">
                      {nextRenewal.start.toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="p-6">
            <CardContent>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Total Subscriptions</p>
                  <p className="text-2xl font-bold">{events.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Calendar Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CalendarDays className="h-5 w-5" />
                  Subscription Calendar
                </CardTitle>
                <CardDescription>
                  Track your subscription renewals and manage your recurring costs
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/subscriptions/add')}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Subscription
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Category Legend */}
            <div className="flex flex-wrap gap-2">
              {Object.entries(categoryConfig).map(([key, config]) => (
                <Badge
                  key={key}
                  variant="secondary"
                  className={cn(
                    "flex items-center gap-1",
                    config.textColor,
                    config.bgColor,
                    config.borderColor
                  )}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: config.color }}
                  />
                  {config.label}
                  {categoryTotals[key] && (
                    <span className="text-xs">₹{categoryTotals[key]}</span>
                  )}
                </Badge>
              ))}
            </div>

            {/* Custom Calendar Toolbar */}
            <div className="flex flex-wrap items-center justify-between py-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={navigateBack}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={navigateNext}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={navigateToday}
                  className="ml-2"
                >
                  Today
                </Button>
              </div>
              <h2 className="text-lg font-semibold">
                {formatDateHeader()}
              </h2>
              <div className="flex items-center gap-1">
                {(['month', 'week', 'day'] as View[]).map((view) => (
                  <Button
                    key={view}
                    variant={currentView === view ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleViewChange(view)}
                    className="capitalize"
                  >
                    {view}
                  </Button>
                ))}
              </div>
            </div>

            {/* Calendar */}
            <div className="w-full overflow-hidden border border-border bg-background">
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                date={currentDate}
                view={currentView}
                onNavigate={handleNavigate}
                onView={handleViewChange}
                views={[Views.MONTH, Views.WEEK, Views.DAY]}
                style={{ height: 600 }}
                className="rbc-calendar"
                toolbar={false}
                showMultiDayTimes={false}
                step={60}
                timeslots={1}
                eventPropGetter={(event) => ({
                  style: {
                    backgroundColor: event.isAutoRenew 
                      ? `${categoryConfig[event.category].color}dd` // Slightly transparent for auto-renew
                      : categoryConfig[event.category].color,
                    color: 'white',
                    borderRadius: '6px',
                    border: event.isAutoRenew ? '2px dashed rgba(255,255,255,0.5)' : 'none',
                    padding: '4px 8px',
                    fontSize: '12px',
                    fontWeight: '500',
                  },
                })}
                onSelectEvent={(event) => {
                  // Extract the original subscription ID from the event ID
                  const originalId = event.id.includes('-') ? event.id.split('-')[0] : event.id
                  router.push(`/subscriptions/${originalId}/edit`)
                }}
                dayPropGetter={(date) => {
                  const today = new Date()
                  const isToday = date.toDateString() === today.toDateString()
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth()
                  return {
                    className: !isCurrentMonth ? 'rbc-off-range' : '',
                    style: {
                      backgroundColor: isToday ? 'hsl(var(--primary) / 0.1)' : 'hsl(var(--background))',
                    }
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Renewals Sidebar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Renewals</CardTitle>
            <CardDescription>Next 3 subscription renewals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingRenewals.length > 0 ? (
                upcomingRenewals.map((renewal, index) => (
                  <div key={renewal.id}>
                    <div className="flex items-center justify-between py-2">
                      <div className="space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {renewal.title.split(' - ')[0]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {renewal.start.toLocaleDateString('en-IN', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                          })}
                          {renewal.isAutoRenew && (
                            <span className="ml-1 text-blue-600">(Auto)</span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            categoryConfig[renewal.category].textColor,
                            categoryConfig[renewal.category].bgColor,
                            categoryConfig[renewal.category].borderColor
                          )}
                        >
                          {categoryConfig[renewal.category].label}
                        </Badge>
                        <Badge variant="secondary" className="font-mono">
                          ₹{renewal.cost.toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                    {index < upcomingRenewals.length - 1 && <Separator />}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No upcoming renewals
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}