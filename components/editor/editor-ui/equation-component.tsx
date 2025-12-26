"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { useLexicalNodeSelection } from "@lexical/react/useLexicalNodeSelection"
import { mergeRegister } from "@lexical/utils"
import {
  $getNodeByKey,
  $getSelection,
  $isNodeSelection,
  CLICK_COMMAND,
  COMMAND_PRIORITY_LOW,
  KEY_BACKSPACE_COMMAND,
  KEY_DELETE_COMMAND,
  NodeKey,
} from "lexical"
import katex from "katex"
import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { $isEquationNode } from "@/components/editor/nodes/equation-node"
import { Button } from "@/components/ui/button"

import "katex/dist/katex.min.css"

type EquationComponentProps = {
  equation: string
  inline: boolean
  nodeKey: NodeKey
}

export default function EquationComponent({
  equation,
  inline,
  nodeKey,
}: EquationComponentProps) {
  const [editor] = useLexicalComposerContext()
  const [isSelected, setSelected, clearSelection] =
    useLexicalNodeSelection(nodeKey)
  const [showEquationEditor, setShowEquationEditor] = useState(false)
  const [pendingEquation, setPendingEquation] = useState(equation)
  // Track displayed equation separately to force re-render after save
  const [displayEquation, setDisplayEquation] = useState(equation)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const katexElementRef = useRef<HTMLSpanElement>(null)

  // Sync states when equation prop changes (from Lexical)
  useEffect(() => {
    setPendingEquation(equation)
    setDisplayEquation(equation)
  }, [equation])

  const onDelete = useCallback(
    (payload: KeyboardEvent) => {
      // Only allow deletion when not in edit mode
      if (isSelected && $isNodeSelection($getSelection()) && !showEquationEditor) {
        const event: KeyboardEvent = payload
        event.preventDefault()
        const node = $getNodeByKey(nodeKey)
        if ($isEquationNode(node)) {
          node.remove()
          return true
        }
      }
      return false
    },
    [isSelected, nodeKey, showEquationEditor]
  )

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        CLICK_COMMAND,
        (event: MouseEvent) => {
          const target = event.target as HTMLElement
          if (
            katexElementRef.current?.contains(target) ||
            target === katexElementRef.current
          ) {
            if (!event.shiftKey) {
              clearSelection()
            }
            setSelected(true)
            // Open editor but don't modify anything yet
            setShowEquationEditor(true)
            return true
          }
          return false
        },
        COMMAND_PRIORITY_LOW
      ),
      editor.registerCommand(
        KEY_DELETE_COMMAND,
        onDelete,
        COMMAND_PRIORITY_LOW
      ),
      editor.registerCommand(
        KEY_BACKSPACE_COMMAND,
        onDelete,
        COMMAND_PRIORITY_LOW
      )
    )
  }, [clearSelection, editor, isSelected, onDelete, setSelected])

  // Render equation with KaTeX when displayEquation changes
  useEffect(() => {
    if (katexElementRef.current) {
      try {
        katex.render(displayEquation, katexElementRef.current, {
          displayMode: !inline,
          throwOnError: false,
          strict: false,
        })
      } catch {
        katexElementRef.current.textContent = displayEquation
      }
    }
  }, [displayEquation, inline])

  useEffect(() => {
    if (showEquationEditor && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [showEquationEditor])

  // Save equation to node and update display
  const confirmEquation = useCallback(() => {
    setDisplayEquation(pendingEquation)
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isEquationNode(node)) {
        node.setEquation(pendingEquation)
      }
    })
    setShowEquationEditor(false)
    editor.focus()
  }, [editor, nodeKey, pendingEquation])

  // Cancel and restore original
  const cancelEditing = useCallback(() => {
    setPendingEquation(displayEquation)
    setShowEquationEditor(false)
    editor.focus()
  }, [displayEquation, editor])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (inline || e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        confirmEquation()
      } else if (e.key === "Escape") {
        e.preventDefault()
        cancelEditing()
      }
    },
    [inline, confirmEquation, cancelEditing]
  )

  if (showEquationEditor) {
    return (
      <div
        className={cn(
          "relative rounded border bg-muted p-2",
          inline ? "inline-block" : "block my-2"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {inline ? "Inline Equation" : "Block Equation"} (LaTeX)
          </span>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              onClick={confirmEquation}
              title="Confirm (Enter)"
            >
              <Check className="h-4 w-4 text-green-600" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              onClick={cancelEditing}
              title="Cancel (Escape)"
            >
              <X className="h-4 w-4 text-red-600" />
            </Button>
          </div>
        </div>
        {inline ? (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={pendingEquation}
            className="w-full rounded border bg-background px-2 py-1 font-mono text-sm"
            onChange={(e) => setPendingEquation(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        ) : (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={pendingEquation}
            className="w-full min-h-24 rounded border bg-background px-2 py-1 font-mono text-sm resize-y"
            onChange={(e) => setPendingEquation(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}
        <div className="mt-2 text-xs text-muted-foreground">
          {inline ? "Enter to confirm, " : "Ctrl+Enter to confirm, "}Escape to cancel
        </div>
        {/* Preview */}
        <div className="mt-2 p-2 rounded bg-background border">
          <span className="text-xs text-muted-foreground block mb-1">Preview:</span>
          <span
            ref={(el) => {
              if (el) {
                try {
                  katex.render(pendingEquation, el, {
                    displayMode: !inline,
                    throwOnError: false,
                    strict: false,
                  })
                } catch {
                  el.textContent = pendingEquation
                }
              }
            }}
            className={inline ? "inline" : "block text-center"}
          />
        </div>
      </div>
    )
  }

  return (
    <span
      ref={katexElementRef}
      className={cn(
        "cursor-pointer rounded transition-colors",
        isSelected && "bg-accent ring-2 ring-accent",
        inline ? "inline mx-1" : "block my-4 text-center"
      )}
      role="button"
      tabIndex={-1}
      title="Click to edit equation"
    />
  )
}
