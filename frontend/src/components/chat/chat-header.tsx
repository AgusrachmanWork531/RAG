'use client'

import React from 'react'
import { FileText, Plus, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Conversation } from '@/types/chat.types'

interface ChatHeaderProps {
  activeConversation: Conversation | null
  onNewChat: () => void
  onToggleSources: () => void
  isSourcesOpen: boolean
}

export function ChatHeader({ activeConversation, onNewChat, onToggleSources, isSourcesOpen }: ChatHeaderProps) {
  const [isEditing, setIsEditing] = React.useState(false)
  const title = activeConversation?.title || 'Ask Product Knowledge'
  return (
    <div className='h-14 border-b flex items-center justify-between px-4 bg-background'>
      <div className='flex items-center gap-4 flex-1 overflow-hidden'>
        <div className='flex flex-col'>
          {isEditing ? <form onSubmit={(event) => { event.preventDefault(); setIsEditing(false) }}><input autoFocus className='font-semibold bg-transparent outline-none ring-1 ring-primary/20 rounded px-1 -ml-1' defaultValue={title} onBlur={() => setIsEditing(false)} /></form> : <h1 className='font-semibold text-sm truncate cursor-pointer hover:text-primary transition-colors' onDoubleClick={() => setIsEditing(true)}>{title}</h1>}
          <div className='flex items-center gap-2 text-xs mt-0.5'><Badge variant='secondary' className='font-normal text-[10px] h-4 px-1.5'>KB: {activeConversation?.knowledgeBaseName || 'Product Documentation'}</Badge><Badge variant='outline' className='font-normal text-[10px] h-4 px-1.5 text-muted-foreground border-border'>Model: Local LLM</Badge></div>
        </div>
      </div>
      <div className='flex items-center gap-1.5'><Button variant='ghost' size='icon' className='h-8 w-8 text-muted-foreground' onClick={onNewChat} title='New Chat'><Plus className='h-4 w-4' /></Button><Button variant={isSourcesOpen ? 'secondary' : 'ghost'} size='icon' className='h-8 w-8 text-muted-foreground' onClick={onToggleSources} title='Toggle Source Panel'><FileText className='h-4 w-4' /></Button><Button variant='ghost' size='icon' className='h-8 w-8 text-muted-foreground' title='Chat Settings'><Settings className='h-4 w-4' /></Button></div>
    </div>
  )
}
