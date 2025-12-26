"use client"

import { useEffect, useCallback, useRef } from "react"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { EditorState, SerializedEditorState } from "lexical"

const STORAGE_KEY = "lexical-editor-state"
const DEBOUNCE_MS = 1000

export function useLocalStoragePlugin() {
  const [editor] = useLexicalComposerContext()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Save to localStorage with debounce
  const saveToStorage = useCallback((editorState: EditorState) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      try {
        const serialized = JSON.stringify(editorState.toJSON())
        localStorage.setItem(STORAGE_KEY, serialized)
      } catch (error) {
        console.error("Failed to save to localStorage:", error)
      }
    }, DEBOUNCE_MS)
  }, [])

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as SerializedEditorState
        editor.setEditorState(editor.parseEditorState(parsed))
      }
    } catch (error) {
      console.error("Failed to load from localStorage:", error)
    }
  }, [editor])

  // Register update listener
  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      saveToStorage(editorState)
    })
  }, [editor, saveToStorage])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
}

export function LocalStoragePlugin() {
  useLocalStoragePlugin()
  return null
}

// Utility to clear localStorage
export function clearEditorStorage() {
  localStorage.removeItem(STORAGE_KEY)
}

// Utility to get stored state
export function getStoredEditorState(): SerializedEditorState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved) as SerializedEditorState
    }
  } catch {
    // Ignore parse errors
  }
  return null
}
