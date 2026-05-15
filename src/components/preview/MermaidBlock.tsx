import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid/dist/mermaid.esm.mjs'

interface MermaidBlockProps {
  code: string
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
})

export function MermaidBlock({ code }: MermaidBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [svgContent, setSvgContent] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!code) return

    const renderDiagram = async () => {
      try {
        setError(null)
        
        const uniqueId = `mermaid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        
        const { svg } = await mermaid.render(uniqueId, code)
        
        setSvgContent(svg)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err)
        setError(errorMessage)
        setSvgContent('')
      }
    }

    renderDiagram()
  }, [code])

  if (error) {
    return (
      <div className="my-4 bg-dark-surface p-4 rounded-lg border border-red-500">
        <div className="text-red-500 text-sm font-mono">Mermaid Error: {error}</div>
        <pre className="text-dark-muted text-xs mt-2 overflow-x-auto whitespace-pre-wrap">{code}</pre>
      </div>
    )
  }

  return (
    <div className="my-4 bg-dark-surface p-4 rounded-lg border border-dark-border overflow-x-auto">
      <div 
        ref={containerRef} 
        className="mermaid-container"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  )
}