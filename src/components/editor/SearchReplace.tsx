import { useState, useCallback } from 'react'
import { useEditorStore } from '../../stores/editorStore'

export function SearchReplace() {
  const [isVisible, setIsVisible] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [matchCount, setMatchCount] = useState(0)
  const [currentMatch, setCurrentMatch] = useState(0)
  const { editorRef } = useEditorStore()

  const findMatches = useCallback(() => {
    if (!editorRef || !searchText) {
      setMatchCount(0)
      setCurrentMatch(0)
      return
    }

    const model = editorRef.getModel()
    if (!model) return

    const content = model.getValue()
    const matches: number[] = []
    let index = 0

    while (index < content.length) {
      const foundIndex = content.indexOf(searchText, index)
      if (foundIndex === -1) break
      matches.push(foundIndex)
      index = foundIndex + searchText.length
    }

    setMatchCount(matches.length)
    setCurrentMatch(matches.length > 0 ? 1 : 0)

    if (matches.length > 0 && matches[0] !== undefined) {
      const position = model.getPositionAt(matches[0])
      editorRef.revealLineInCenter(position.lineNumber)
      editorRef.setSelection({
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column + searchText.length,
      })
      editorRef.focus()
    }
  }, [editorRef, searchText])

  const findNext = useCallback(() => {
    if (!editorRef || !searchText || matchCount === 0) return

    const model = editorRef.getModel()
    if (!model) return

    const content = model.getValue()
    const matches: number[] = []
    let index = 0

    while (index < content.length) {
      const foundIndex = content.indexOf(searchText, index)
      if (foundIndex === -1) break
      matches.push(foundIndex)
      index = foundIndex + searchText.length
    }

    const nextMatch = currentMatch >= matches.length ? 1 : currentMatch + 1
    setCurrentMatch(nextMatch)

    const matchIndex = matches[nextMatch - 1]
    if (matchIndex !== undefined) {
      const position = model.getPositionAt(matchIndex)
      editorRef.revealLineInCenter(position.lineNumber)
      editorRef.setSelection({
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column + searchText.length,
      })
      editorRef.focus()
    }
  }, [editorRef, searchText, matchCount, currentMatch])

  const findPrevious = useCallback(() => {
    if (!editorRef || !searchText || matchCount === 0) return

    const model = editorRef.getModel()
    if (!model) return

    const content = model.getValue()
    const matches: number[] = []
    let index = 0

    while (index < content.length) {
      const foundIndex = content.indexOf(searchText, index)
      if (foundIndex === -1) break
      matches.push(foundIndex)
      index = foundIndex + searchText.length
    }

    const prevMatch = currentMatch <= 1 ? matches.length : currentMatch - 1
    setCurrentMatch(prevMatch)

    const matchIndex = matches[prevMatch - 1]
    if (matchIndex !== undefined) {
      const position = model.getPositionAt(matchIndex)
      editorRef.revealLineInCenter(position.lineNumber)
      editorRef.setSelection({
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column + searchText.length,
      })
      editorRef.focus()
    }
  }, [editorRef, searchText, matchCount, currentMatch])

  const replaceOne = useCallback(() => {
    if (!editorRef || !searchText) return

    const selection = editorRef.getSelection()
    if (!selection) return

    const selectedText = editorRef.getModel()?.getValueInRange(selection)
    if (selectedText === searchText) {
      editorRef.executeEdits('replace', [
        {
          range: selection,
          text: replaceText,
        },
      ])
      findMatches()
    }
  }, [editorRef, searchText, replaceText, findMatches])

  const replaceAll = useCallback(() => {
    if (!editorRef || !searchText) return

    const model = editorRef.getModel()
    if (!model) return

    const content = model.getValue()
    const newContent = content.split(searchText).join(replaceText)

    editorRef.setValue(newContent)
    setMatchCount(0)
    setCurrentMatch(0)
  }, [editorRef, searchText, replaceText])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      findMatches()
    } else if (e.key === 'Escape') {
      setIsVisible(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsVisible(true)}
        className="toolbar-button"
        title="Search & Replace (Ctrl+F)"
      >
        🔍
      </button>

      {isVisible && (
        <div className="absolute top-12 right-4 bg-dark-surface border border-dark-border rounded-lg p-4 shadow-xl z-50 w-80">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-dark-text">Search & Replace</h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-dark-muted hover:text-dark-text"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search..."
                className="flex-1 px-3 py-2 bg-dark-bg border border-dark-border rounded text-dark-text text-sm focus:outline-none focus:border-blue-500"
                autoFocus
              />
              <button
                onClick={findMatches}
                className="px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                Find
              </button>
            </div>

            {matchCount > 0 && (
              <div className="flex items-center gap-2 text-sm text-dark-muted">
                <button
                  onClick={findPrevious}
                  className="px-2 py-1 bg-dark-bg border border-dark-border rounded hover:bg-dark-border"
                >
                  ↑
                </button>
                <span>
                  {currentMatch} / {matchCount} matches
                </span>
                <button
                  onClick={findNext}
                  className="px-2 py-1 bg-dark-bg border border-dark-border rounded hover:bg-dark-border"
                >
                  ↓
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="Replace with..."
                className="flex-1 px-3 py-2 bg-dark-bg border border-dark-border rounded text-dark-text text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={replaceOne}
                disabled={matchCount === 0}
                className="flex-1 px-3 py-2 bg-dark-bg border border-dark-border rounded text-sm text-dark-text hover:bg-dark-border disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Replace
              </button>
              <button
                onClick={replaceAll}
                disabled={matchCount === 0}
                className="flex-1 px-3 py-2 bg-dark-bg border border-dark-border rounded text-sm text-dark-text hover:bg-dark-border disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Replace All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}