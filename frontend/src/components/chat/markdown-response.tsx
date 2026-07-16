import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

export function MarkdownResponse({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: (props) => <div className='my-3 overflow-x-auto rounded-lg border'><table className='w-full text-sm' {...props} /></div>,
        th: (props) => <th className='border-b bg-muted px-3 py-2 text-left font-medium' {...props} />,
        td: (props) => <td className='border-b px-3 py-2 align-top' {...props} />,
        code: ({ className, children, ...props }) => <code className={cn('rounded bg-muted px-1 py-0.5 text-[0.9em]', className)} {...props}>{children}</code>,
        pre: (props) => <pre className='my-3 overflow-x-auto rounded-lg border bg-muted p-3 text-sm' {...props} />,
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
