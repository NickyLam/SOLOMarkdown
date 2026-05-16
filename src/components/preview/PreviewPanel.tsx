import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { useEditorStore } from '../../stores/editorStore'
import { CodeBlock } from './CodeBlock'
import { MermaidBlock } from './MermaidBlock'

interface MathProps {
  value: string
}

const customComponents: Components & Record<string, unknown> = {
  code: ({ className, children }) => {
    const match = /language-(\w+)/.exec(className || '')
    const language = match && match[1] ? match[1] : ''
    const rawChildren = children ?? ''
    let codeString = ''

    if (typeof rawChildren === 'string') {
      codeString = rawChildren.trim()
    } else if (Array.isArray(rawChildren)) {
      codeString = rawChildren.map(c => String(c)).join('').trim()
    } else {
      codeString = String(rawChildren).trim()
    }

    if (language === 'mermaid') {
      return <MermaidBlock code={codeString} />
    }

    if (!className) {
      return <code className="bg-dark-surface px-1 py-0.5 rounded text-sm">{children}</code>
    }

    return (
      <CodeBlock language={language} code={codeString} />
    )
  },
  math: ({ value }: MathProps) => (
    <span className="katex-display">{value}</span>
  ),
  inlineMath: ({ value }: MathProps) => (
    <span className="katex-inline">{value}</span>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-dark-border px-3 py-2 text-left font-medium">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border border-dark-border px-3 py-2">{children}</td>
  ),
}

export function PreviewPanel() {
  const { content } = useEditorStore()

  return (
    <div id="preview-panel" className="preview-container prose prose-invert max-w-none h-full overflow-auto p-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={customComponents}
      >
        {content || 'Start typing to see the preview...'}
      </ReactMarkdown>
    </div>
  )
}