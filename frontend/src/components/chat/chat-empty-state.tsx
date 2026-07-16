'use client'

import React from 'react'
import { Sparkles, FileText, Search, Combine, BookOpen } from 'lucide-react'
import { Card } from '@/components/ui/card'

const SUGGESTIONS = [
  {
    title: 'Summarize a file',
    icon: FileText,
  },
  {
    title: 'Find information about...',
    icon: Search,
  },
  {
    title: 'Compare documents',
    icon: Combine,
  },
  {
    title: 'Explain a technical concept',
    icon: BookOpen,
  },
]

interface ChatEmptyStateProps {
  onSuggestionClick: (text: string) => void
}

export function ChatEmptyState({ onSuggestionClick }: ChatEmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-3xl mx-auto w-full animate-in fade-in duration-500">
      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>
      
      <h2 className="text-2xl font-semibold tracking-tight mb-2">What would you like to know?</h2>
      <p className="text-muted-foreground mb-8">
        Ask questions based on your uploaded knowledge base.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl mb-12">
        {SUGGESTIONS.map((suggestion) => (
          <Card 
            key={suggestion.title}
            className="p-4 flex items-center gap-3 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors text-left"
            onClick={() => onSuggestionClick(suggestion.title)}
          >
            <div className="bg-background rounded-md p-2 border shadow-sm">
              <suggestion.icon className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-medium">{suggestion.title}</span>
          </Card>
        ))}
      </div>
    </div>
  )
}
