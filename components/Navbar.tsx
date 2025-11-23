"use client"

import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar'
import { Home, LogOut, Moon, Settings, Sun, User } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from './ui/button'
import { useTheme } from 'next-themes'
import { SidebarTrigger } from './ui/sidebar'
import { useSession, signOut } from 'next-auth/react'

const Navbar = () => {
    const { theme, setTheme } = useTheme();
    const { data: session, status } = useSession();

    const handleSignOut = async () => {
        await signOut({ 
            callbackUrl: '/'
        });
    };

    const getUserInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <nav className='p-4 flex items-center justify-between'>
            <SidebarTrigger className='cursor-pointer'/>
            <div className='flex items-center gap-4'>
                <Link href="/dashboard">
                    <Button variant="ghost" size="icon" className='cursor-pointer'>
                        <Home className="h-5 w-5" />
                    </Button>
                </Link>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="cursor-pointer border-none shadow-none focus-visible:ring-0 focus:ring-0 mr-1">
                            <Sun className="h-6 w-6 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                            <Moon className="absolute h-6 w-6 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                            <span className="sr-only">Toggle theme</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setTheme("light")} className='cursor-pointer'>
                            Light
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTheme("dark")} className='cursor-pointer'>
                            Dark
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTheme("system")} className='cursor-pointer'>
                            System
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                
                {status === "loading" ? (
                    // Loading state
                    <div className="h-9 w-9 rounded-full bg-gray-200 animate-pulse" />
                ) : session?.user ? (
                    // User is authenticated
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            <Avatar>
                                <AvatarImage 
                                    src={session.user.image || "/featured.jpg"} 
                                    width={25} 
                                    height={25} 
                                    className='rounded-full h-9 w-9'
                                />
                                <AvatarFallback className="h-9 w-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm font-medium">
                                    {session.user.name 
                                        ? getUserInitials(session.user.name)
                                        : session.user.email?.[0]?.toUpperCase() || "U"
                                    }
                                </AvatarFallback>
                            </Avatar>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent sideOffset={10}>
                            <DropdownMenuLabel>
                                <div className="flex flex-col">
                                    <span>{session.user.name || "User"}</span>
                                    <span className="text-xs text-gray-500 font-normal">
                                        {session.user.email}
                                    </span>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <User className='h-[1.2rem] w-[1.2rem] mr-2'/>
                                Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings className='h-[1.2rem] w-[1.2rem] mr-2'/>
                                Settings
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                                className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950"
                                onClick={handleSignOut}
                            >
                                <LogOut className='h-[1.2rem] w-[1.2rem] mr-2'/>
                                Sign Out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : null}
            </div>
        </nav>
    )
}

export default Navbar
