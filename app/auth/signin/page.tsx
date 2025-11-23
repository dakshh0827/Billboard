"use client"

import React from 'react'
import Image from 'next/image'
import { signIn } from 'next-auth/react'
import { showError, showLoading } from '@/lib/toast'

const SignInPage: React.FC = () => {
  const handleOAuthSignIn = (provider: string) => {
    showLoading(`Redirecting to ${provider}...`)
    signIn(provider, { callbackUrl: '/dashboard' })
  }

  return (
    <div className="flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Logo or Title */}
        <div className="flex flex-col items-center mb-4">
          <Image 
            src="/featured.jpg" 
            alt="Logo" 
            width={40} 
            height={40} 
            className="mb-4 rounded-full w-12 h-12"
            onError={() => showError('Failed to load logo image')}
          />
          <h2 className="text-xl font-bold text-foreground mb-1">Login or Register to your account</h2>
          <p className="text-muted-foreground text-xs">Welcome to billboard!</p>
        </div>

        {/* Social Sign In Buttons */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => handleOAuthSignIn('google')}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md bg-zinc-100 dark:bg-zinc-900 text-black dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-sm cursor-pointer"
          >
            <Image 
              src="/google.jpeg" 
              alt="Google" 
              width={18} 
              height={18}
              onError={() => showError('Failed to load Google icon')}
              className="rounded-full"
            />
            Continue with Google
          </button>
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => handleOAuthSignIn('github')}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md bg-zinc-100 dark:bg-zinc-900 text-black dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-sm cursor-pointer"
          >
            <Image 
              src="/github.webp" 
              alt="GitHub" 
              width={18} 
              height={18}
              onError={() => showError('Failed to load GitHub icon')}
              className="rounded-full"
            />
            Continue with GitHub
          </button>
        </div>
      </div>
    </div>
  )
}

export default SignInPage
