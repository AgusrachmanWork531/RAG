'use client'

import React from 'react'
import { AppSidebar } from './app-sidebar'
import { TopNav } from './top-nav'

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex h-screen overflow-hidden bg-background'>
      <AppSidebar />
      <div className='flex min-w-0 flex-1 flex-col'>
        <TopNav onMenuClick={() => undefined} />
        <main className='relative flex-1 overflow-hidden'>{children}</main>
      </div>
    </div>
  )
}
