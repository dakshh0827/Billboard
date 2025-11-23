"use client"

import React, { useState, useEffect } from 'react';
import { useTheme } from "next-themes";
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  BarChart3,
  CreditCard,
  Users,
  TrendingUp,
  Shield,
  Zap,
  ArrowRight,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import Link from 'next/link'; // Import Link

const features = [
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Get deep insights into your subscription metrics with real-time analytics and custom reports."
  },
  {
    icon: CreditCard,
    title: "Payment Management",
    description: "Handle all payment processes, invoicing, and billing cycles with automated workflows."
  },
  {
    icon: Users,
    title: "Customer Management",
    description: "Manage your subscriber base with advanced segmentation and customer lifecycle tracking."
  },
  {
    icon: TrendingUp,
    title: "Revenue Optimization",
    description: "Maximize your recurring revenue with intelligent pricing strategies and churn prevention."
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description: "Enterprise-grade security with SOC 2 compliance and data encryption at rest and in transit."
  },
  {
    icon: Zap,
    title: "API Integration",
    description: "Seamlessly integrate with your existing tools through our robust API and webhook system."
  }
];

const Page = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const { setTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignIn = () => {
    console.log('Redirecting to sign in...');
    router.push("/auth/signin")
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className={`sticky top-0 z-50 border-b transition-all duration-300 bg-background`}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold">
              billboard
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-2">
            {/* Theme Toggle Button */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="mr-1 cursor-pointer">
                  <Sun className="h-6 w-6 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                  <Moon className="absolute h-6 w-6 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              onClick={handleSignIn}
              variant="default"
              className="px-6 py-2 cursor-pointer"
            >
              Sign In
            </Button>
          </div>
          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t bg-background">
            <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="mr-1 cursor-pointer">
                    <Sun className="h-6 w-6 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                    <Moon className="absolute h-6 w-6 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    <span className="sr-only">Toggle theme</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setTheme("light")}>
                    Light
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("dark")}>
                    Dark
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("system")}>
                    System
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                onClick={handleSignIn}
                variant="default"
                className="w-full"
              >
                Sign In
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 mt-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left side - Hero content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  billboard
                  <br />
                  board your subs
                  <br />
                  <span className="text-muted-foreground">bill your subs</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Manage all your subscriptions on one platform.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleSignIn}
                  variant="default"
                  className="px-8 py-6 text-lg font-semibold cursor-pointer"
                >
                  Start Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>
            {/* Right side - 3D Model placeholder */}
            <div className="relative">
              <div className="w-full h-96 rounded-2xl border flex items-center justify-center bg-muted">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto animate-pulse bg-background">
                    <BarChart3 className="w-10 h-10" />
                  </div>
                  <p className="text-muted-foreground">3D Model Coming Soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-4">
            <h2 className="text-2xl md:text-5xl font-bold mb-6">
              why billboard
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Everything you need to build, manage, and scale your subscription business with confidence and precision.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="hover:border-primary transition-all duration-300 group"
              >
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 bg-muted">
                    <feature.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold">
              Ready to <span className="text-muted-foreground">Transform</span> Your Experience?
            </h2>
            <p className="text-xl text-muted-foreground">
              Join billboard to get rid of multi-platform management.
            </p>
            <Button
              onClick={handleSignIn}
              variant="default"
              className="px-12 py-6 text-lg font-semibold cursor-pointer"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 bg-background">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold">
                billboard
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                Contact Developer
              </button>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-muted-foreground">
            <p>&copy; 2025 SubsFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Page;