declare module 'mermaid/dist/mermaid.esm.mjs' {
  interface MermaidConfig {
    startOnLoad?: boolean
    theme?: 'default' | 'dark' | 'forest' | 'neutral'
    securityLevel?: 'strict' | 'loose' | 'antiscript' | 'sandbox'
    logLevel?: 'debug' | 'info' | 'warn' | 'error' | 'fatal'
    flowchart?: {
      curve?: 'basis' | 'linear' | 'step'
      padding?: number
      useMaxWidth?: boolean
    }
    sequence?: {
      diagramMarginX?: number
      diagramMarginY?: number
      actorMargin?: number
      width?: number
      height?: number
      boxMargin?: number
      boxTextMargin?: number
      noteMargin?: number
      messageMargin?: number
      mirrorActors?: boolean
      bottomMarginAdj?: number
      useMaxWidth?: boolean
      rightAngles?: boolean
      showSequenceNumbers?: boolean
    }
    gantt?: {
      titleTopMargin?: number
      barHeight?: number
      barGap?: number
      topPadding?: number
      leftPadding?: number
      gridLineStartPadding?: number
      fontSize?: number
      fontFamily?: string
      numberSectionStyles?: number
      axisFormat?: string
    }
  }

  interface RenderResult {
    svg: string
  }

  function initialize(config: MermaidConfig): void
  function render(id: string, code: string): Promise<RenderResult>
  function parse(code: string): Promise<boolean>

  const mermaid: {
    initialize: (config: MermaidConfig) => void
    render: (id: string, code: string) => Promise<RenderResult>
    parse: (code: string) => Promise<boolean>
  }

  export default mermaid
  export { initialize, render, parse, MermaidConfig, RenderResult }
}