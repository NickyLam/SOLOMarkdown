import { useEffect, useRef } from 'react'
import Prism from 'prismjs'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-markdown'
import 'prismjs/components/prism-yaml'
import 'prismjs/components/prism-sql'

interface CodeBlockProps {
  language: string
  code: string
}

const languageMap: Record<string, string> = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  sh: 'bash',
  shell: 'bash',
  yml: 'yaml',
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null)
  const safeCode = code || ''

  const normalizedLanguage = languageMap[language] || language || 'plaintext'

  useEffect(() => {
    if (codeRef.current && safeCode) {
      Prism.highlightElement(codeRef.current)
    }
  }, [safeCode, normalizedLanguage])

  const handleCopy = async () => {
    if (safeCode) {
      await navigator.clipboard.writeText(safeCode)
    }
  }

  return (
    <div className="relative group my-4">
      <div className="flex items-center justify-between bg-dark-surface px-4 py-2 rounded-t-lg border border-dark-border">
        <span className="text-xs text-dark-muted font-mono">{normalizedLanguage}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-dark-muted hover:text-dark-text transition-colors"
        >
          Copy
        </button>
      </div>
      <pre className="bg-dark-bg p-4 rounded-b-lg border border-dark-border border-t-0 overflow-x-auto !m-0">
        <code
          ref={codeRef}
          className={`language-${normalizedLanguage} font-mono text-sm !bg-transparent`}
        >
          {safeCode}
        </code>
      </pre>
    </div>
  )
}