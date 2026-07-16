'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight, Database, HelpCircle, History, Library, MessageSquare, Plus, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { apiClient } from '@/lib/api-client'
import { useChatStore } from '@/store/chat.store'
import { useKnowledgeStore } from '@/store/knowledge.store'
import { APP_NAME } from '@/constants/app'

type BackendStatus = 'checking' | 'online' | 'offline'

export function AppSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking')
  const { knowledgeBases, fetchKnowledgeBases } = useKnowledgeStore()
  const startNewConversation = useChatStore((state) => state.startNewConversation)

  useEffect(() => {
    fetchKnowledgeBases()
    apiClient.get<{ status: string }>('/health')
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'))
  }, [fetchKnowledgeBases])

  const handleNewChat = () => {
    const knowledgeBase = knowledgeBases[0]
    startNewConversation(knowledgeBase?.id ?? 'kb-1', knowledgeBase?.name ?? 'Local Documents')
  }

  const menuItems = [{ name: 'Chat', href: '/', icon: MessageSquare }, { name: 'Knowledge', href: '/knowledge', icon: Library }, { name: 'History', href: '/history', icon: History }]
  const bottomItems = [{ name: 'Settings', href: '/settings', icon: Settings }, { name: 'Help', href: '#', icon: HelpCircle }]
  const statusClass = backendStatus === 'online' ? 'bg-emerald-500' : backendStatus === 'offline' ? 'bg-red-500' : 'bg-amber-500'
  const statusLabel = backendStatus === 'online' ? 'Backend online' : backendStatus === 'offline' ? 'Backend offline' : 'Checking backend'

  return (
    <aside className={cn('hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 relative', collapsed ? 'w-[80px]' : 'w-[260px]')}>
      <div className='p-4'><div className={cn('mb-3 text-sm font-semibold', collapsed && 'sr-only')}>{APP_NAME}</div><Link href='/' title='New Chat' onClick={handleNewChat} className={cn('inline-flex h-8 w-full items-center gap-2 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80', collapsed ? 'justify-center px-0' : 'justify-start')}><Plus className='h-4 w-4' />{!collapsed && <span>New Chat</span>}</Link></div>
      <ScrollArea className='flex-1 px-3'><div className='space-y-1 py-2'>{!collapsed && <p className='px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>Main Menu</p>}{menuItems.map((item) => <SidebarLink key={item.name} item={item} active={pathname === item.href} collapsed={collapsed} />)}</div><div className='space-y-1 py-4'>{!collapsed && <p className='px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>Workspaces</p>}{knowledgeBases.slice(0, 5).map((kb) => <SidebarLink key={kb.id} item={{ name: kb.name, href: '/knowledge/' + kb.id, icon: Database }} active={pathname === '/knowledge/' + kb.id} collapsed={collapsed} />)}</div></ScrollArea>
      <div className='mt-auto space-y-1 border-t p-3'>{bottomItems.map((item) => <SidebarLink key={item.name} item={item} active={pathname === item.href} collapsed={collapsed} />)}<div className={cn('flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground', collapsed && 'justify-center px-0')} title={statusLabel}><span className={cn('size-2 rounded-full', statusClass)} />{!collapsed && <span>{statusLabel}</span>}</div></div>
      <Button variant='ghost' size='icon' className='absolute -right-3 top-12 h-6 w-6 rounded-full border bg-background shadow-sm z-10' onClick={() => setCollapsed(!collapsed)} aria-label='Toggle sidebar'>{collapsed ? <ChevronRight className='h-3 w-3' /> : <ChevronLeft className='h-3 w-3' />}</Button>
    </aside>
  )
}

function SidebarLink({ item, active, collapsed }: { item: { name: string; href: string; icon: React.ComponentType<{ className?: string }> }; active: boolean; collapsed: boolean }) {
  return <Link href={item.href} title={collapsed ? item.name : undefined} className={cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors', active ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground', collapsed && 'justify-center px-0')}><item.icon className='h-4 w-4' />{!collapsed && <span className='truncate'>{item.name}</span>}</Link>
}
