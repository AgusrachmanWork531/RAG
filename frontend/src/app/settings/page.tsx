'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/page-header'
import { useSettingsStore } from '@/store/settings.store'

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className='grid gap-1.5 text-sm font-medium'>{label}{children}</label> }
function Toggle({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) { return <label className='flex items-center justify-between rounded-lg border p-3 text-sm'><span>{label}</span><input type='checkbox' defaultChecked={defaultChecked} className='size-4 accent-primary' /></label> }

export default function SettingsPage() {
  const { settings, fetchSettings, saveSettings } = useSettingsStore()
  const [tab, setTab] = useState('general')
  useEffect(() => { fetchSettings() }, [fetchSettings])
  if (!settings) return <div className='p-6 text-sm text-muted-foreground'>Loading settings...</div>
  const save = async () => { await saveSettings(settings); toast.success('Settings saved') }
  return (
    <div className='flex h-full flex-col overflow-auto'>
      <PageHeader title='Settings' description='Configure workspace defaults, model behavior, retrieval, appearance, and privacy.' actions={<Button onClick={save}>Save changes</Button>} />
      <div className='p-4 sm:p-6'>
        <Tabs value={tab} onValueChange={setTab} orientation='vertical' className='grid gap-5 lg:grid-cols-[220px_1fr]'>
          <TabsList className='h-fit w-full items-stretch'><TabsTrigger value='general'>General</TabsTrigger><TabsTrigger value='model'>Model</TabsTrigger><TabsTrigger value='retrieval'>Retrieval</TabsTrigger><TabsTrigger value='appearance'>Appearance</TabsTrigger><TabsTrigger value='privacy'>Data and Privacy</TabsTrigger></TabsList>
          <TabsContent value='general'><Section title='General Settings' description='Workspace defaults used across chat and knowledge pages.'><Field label='Workspace name'><Input defaultValue={settings.general.workspaceName} /></Field><Field label='Default knowledge base'><Input defaultValue={settings.general.defaultKnowledgeBaseId} /></Field><Field label='Default language'><Input defaultValue={settings.general.defaultLanguage} /></Field><Toggle label='Auto-save chat' defaultChecked={settings.general.autoSaveChat} /><Field label='Citation display preference'><select defaultValue={settings.general.citationDisplay} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='inline'>Inline</option><option value='footnote'>Footnote</option><option value='hidden'>Hidden</option></select></Field></Section></TabsContent>
          <TabsContent value='model'><Section title='Model Settings' description='Mock provider fields without exposing real secrets.'><Field label='Provider'><select defaultValue={settings.model.provider} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='local'>Local Model</option><option value='ollama'>Ollama</option><option value='openai-compatible'>OpenAI-compatible API</option><option value='custom'>Custom endpoint</option></select></Field><Field label='Model'><Input defaultValue={settings.model.model} /></Field><Field label='Base URL'><Input defaultValue={settings.model.baseUrl} /></Field><Field label='Masked API key'><Input type='password' placeholder='sk-••••••••••••••••' /></Field><Field label='Temperature'><Slider defaultValue={[settings.model.temperature]} min={0} max={1} step={0.05} /></Field><Field label='Maximum output tokens'><Input type='number' defaultValue={settings.model.maxOutputTokens} /></Field><Toggle label='Streaming' defaultChecked={settings.model.streaming} /></Section></TabsContent>
          <TabsContent value='retrieval'><Section title='Retrieval Settings' description='Tune how source chunks are selected before generation.'><Field label='Search strategy'><select defaultValue={settings.retrieval.searchStrategy} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='semantic'>Semantic</option><option value='keyword'>Keyword</option><option value='hybrid'>Hybrid</option></select></Field><Field label='Top K'><Input type='number' defaultValue={settings.retrieval.topK} /></Field><Field label='Similarity threshold'><Slider defaultValue={[settings.retrieval.similarityThreshold]} min={0} max={1} step={0.05} /></Field><Toggle label='Reranker' defaultChecked={settings.retrieval.rerankerEnabled} /><Field label='Maximum context chunks'><Input type='number' defaultValue={settings.retrieval.maxContextChunks} /></Field><Toggle label='Require citations' defaultChecked={settings.retrieval.requireCitation} /><Toggle label='Include source metadata' defaultChecked={settings.retrieval.includeSourceMetadata} /><Field label='Hybrid search weights'><Slider defaultValue={[settings.retrieval.hybridSearchAlpha]} min={0} max={1} step={0.05} /></Field></Section></TabsContent>
          <TabsContent value='appearance'><Section title='Appearance Settings' description='Control theme, density, sidebar behavior, and response scale.'><Field label='Theme'><select defaultValue={settings.appearance.theme} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='light'>Light mode</option><option value='dark'>Dark mode</option><option value='system'>System mode</option></select></Field><Toggle label='Compact mode' defaultChecked={settings.appearance.compactMode} /><Field label='Sidebar behavior'><select defaultValue={settings.appearance.sidebarBehavior} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='always-open'>Always open</option><option value='auto-collapse'>Auto collapse</option><option value='always-collapsed'>Always collapsed</option></select></Field><Field label='Response font size'><select defaultValue={settings.appearance.responseFontSize} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='sm'>Small</option><option value='md'>Medium</option><option value='lg'>Large</option></select></Field></Section></TabsContent>
          <TabsContent value='privacy'><Section title='Data and Privacy' description='Mock controls for local-first RAG workspace behavior.'><Toggle label='Keep uploaded documents local' defaultChecked /><Toggle label='Allow anonymous product analytics' /><Toggle label='Redact sensitive snippets in exports' defaultChecked /><Button variant='destructive'>Clear local mock data</Button></Section></TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <Card className='shadow-none'><CardHeader><CardTitle>{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader><CardContent className='grid gap-4 sm:grid-cols-2'>{children}</CardContent></Card>
}
