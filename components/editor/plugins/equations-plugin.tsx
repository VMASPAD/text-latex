"use client"

import { useEffect } from "react"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_EDITOR,
  createCommand,
  LexicalCommand,
} from "lexical"
import { $insertNodeToNearestRoot } from "@lexical/utils"

import {
  $createEquationNode,
  EquationNode,
} from "@/components/editor/nodes/equation-node"

export type InsertEquationPayload = {
  equation: string
  inline: boolean
}

export const INSERT_EQUATION_COMMAND: LexicalCommand<InsertEquationPayload> =
  createCommand("INSERT_EQUATION_COMMAND")

export function EquationsPlugin(): null {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    if (!editor.hasNodes([EquationNode])) {
      throw new Error(
        "EquationsPlugin: EquationNode not registered on editor"
      )
    }

    return editor.registerCommand<InsertEquationPayload>(
      INSERT_EQUATION_COMMAND,
      (payload) => {
        const { equation, inline } = payload
        const equationNode = $createEquationNode(equation, inline)

        const selection = $getSelection()
        if ($isRangeSelection(selection)) {
          if (inline) {
            selection.insertNodes([equationNode])
          } else {
            $insertNodeToNearestRoot(equationNode)
          }
        } else {
          $insertNodeToNearestRoot(equationNode)
        }
        return true
      },
      COMMAND_PRIORITY_EDITOR
    )
  }, [editor])

  return null
}
