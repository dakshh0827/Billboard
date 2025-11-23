"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Calendar, ChevronDown, ChevronUp, Home, Inbox, Plus, Projector, Search, Settings, User2, CreditCard, List } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@radix-ui/react-collapsible'

const items = [
    {
        title: "Home",
        url: "/",
        icon: Home,
    },
    {
        title: "Inbox",
        url: "#",
        icon: Inbox,
    },
    {
        title: "Calendar",
        url: "#",
        icon: Calendar,
    },
    {
        title: "Search",
        url: "#",
        icon: Search,
    },
    {
        title: "Settings",
        url: "#",
        icon: Settings,
    },
]

type Subscription = {
  id: string | number;
  name: string;
  // add other fields if needed
};

const AppSidebar = () => {
  const router = useRouter();
  const { subscriptions, fetchSubscriptions, loading } = useSubscriptionStore()

  useEffect(() => {
    fetchSubscriptions()
  }, [fetchSubscriptions])

  return (
    <Sidebar collapsible='icon'>
        <SidebarHeader className='py-4'>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/">
                            <Image src="/featured.jpg" alt="logo" width={20} height={20} className='rounded-full'/>
                            <span>Dash</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
            <SidebarGroup>
                <SidebarGroupLabel>Application</SidebarGroupLabel>
                <SidebarGroupContent>
                    <SidebarMenu>
                        {items.map(item => (
                            <SidebarMenuItem key={item.title}>
                            {item.title === 'Calendar' ? (
                                <SidebarMenuButton onClick={() => router.push('/calendar')} className='cursor-pointer'>
                                    <item.icon />
                                    <span>{item.title}</span>
                                </SidebarMenuButton>
                            ) : (
                                <SidebarMenuButton asChild>
                                    <Link href={item.url}>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            )}
                            {item.title === "Inbox" && (
                                <SidebarMenuBadge>19</SidebarMenuBadge>
                            )}
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
                <SidebarGroupLabel>Subscriptions</SidebarGroupLabel>
                <SidebarGroupAction onClick={() => router.push('/subscriptions/add')}>
                    <Plus /> <span className='sr-only'>Add Subscription</span>
                </SidebarGroupAction>
                <SidebarGroupContent>
                    <SidebarMenu>
                    {loading ? (
                        <SidebarMenuItem>
                            <SidebarMenuButton disabled>
                            <CreditCard />
                            Loading...
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        ) : (
                        subscriptions.slice(0, 4).map((subscription) => (
                            <SidebarMenuItem key={subscription.id}>
                            <SidebarMenuButton asChild>
                                <Link href={`/subscriptions/${subscription.id}`}>
                                <CreditCard />
                                <span className="truncate">{subscription.name}</span>
                                </Link>
                            </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))
                    )}
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                        <Link href="/subscriptions">
                            <List />
                            All Subscriptions
                        </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
                <SidebarGroupLabel>Projects</SidebarGroupLabel>
                <SidebarGroupAction>
                    <Plus /> <span className='sr-only'>Add Project</span>
                </SidebarGroupAction>
                <SidebarGroupContent>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link href="#">
                                    <Projector />
                                    See All Projects
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link href="#">
                                    <Plus />
                                    Add Project
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
            <Collapsible defaultOpen className='group/collapsible'>
                <SidebarGroup>
                    <SidebarGroupLabel asChild>
                        <CollapsibleTrigger>
                            Collapsible group
                            <ChevronDown className='ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180'/>
                        </CollapsibleTrigger>
                    </SidebarGroupLabel>
                    <CollapsibleContent>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <Link href="#">
                                            <Projector />
                                            See All Projects
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <Link href="#">
                                            <Plus />
                                            Add Project
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </CollapsibleContent>
                </SidebarGroup>
            </Collapsible>
        </SidebarContent>
        <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton>
                                    <User2 /> Tester 1 <ChevronUp className='ml-auto' />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                            <DropdownMenuItem>Account</DropdownMenuItem>
                            <DropdownMenuItem>Settings</DropdownMenuItem>
                            <DropdownMenuItem>Sign out</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
