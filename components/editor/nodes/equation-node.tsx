"use client"

import type { JSX } from "react"
import {
  $applyNodeReplacement,
  DecoratorNode,
  DOMConversionMap,
  DOMExportOutput,
  EditorConfig,
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from "lexical"
import { Suspense, lazy } from "react"

const EquationComponent = lazy(
  () => import("@/components/editor/editor-ui/equation-component")
)

export type SerializedEquationNode = Spread<
  {
    equation: string
    inline: boolean
  },
  SerializedLexicalNode
>

export class EquationNode extends DecoratorNode<JSX.Element> {
  __equation: string
  __inline: boolean

  static getType(): string {
    return "equation"
  }

  static clone(node: EquationNode): EquationNode {
    return new EquationNode(node.__equation, node.__inline, node.__key)
  }

  constructor(equation: string, inline?: boolean, key?: NodeKey) {
    super(key)
    this.__equation = equation
    this.__inline = inline ?? false
  }

  static importJSON(serializedNode: SerializedEquationNode): EquationNode {
    const node = $createEquationNode(
      serializedNode.equation,
      serializedNode.inline
    )
    return node
  }

  exportJSON(): SerializedEquationNode {
    return {
      equation: this.getEquation(),
      inline: this.__inline,
      type: "equation",
      version: 1,
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement(this.__inline ? "span" : "div")
    element.className = "editor-equation"
    return element
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement(this.__inline ? "span" : "div")
    element.setAttribute("data-lexical-equation", "true")
    element.setAttribute("data-equation", this.__equation)
    element.setAttribute("data-inline", String(this.__inline))
    const katexElement = document.createElement("span")
    katexElement.textContent = this.__inline
      ? `\\(${this.__equation}\\)`
      : `\\[${this.__equation}\\]`
    element.appendChild(katexElement)
    return { element }
  }

  static importDOM(): DOMConversionMap | null {
    return {
      span: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute("data-lexical-equation")) {
          return null
        }
        return {
          conversion: (element: HTMLElement) => {
            const equation = element.getAttribute("data-equation") || ""
            const inline = element.getAttribute("data-inline") === "true"
            const node = $createEquationNode(equation, inline)
            return { node }
          },
          priority: 2,
        }
      },
      div: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute("data-lexical-equation")) {
          return null
        }
        return {
          conversion: (element: HTMLElement) => {
            const equation = element.getAttribute("data-equation") || ""
            const inline = element.getAttribute("data-inline") === "true"
            const node = $createEquationNode(equation, inline)
            return { node }
          },
          priority: 2,
        }
      },
    }
  }

  updateDOM(): boolean {
    return false
  }

  getEquation(): string {
    return this.__equation
  }

  setEquation(equation: string): void {
    const writable = this.getWritable()
    writable.__equation = equation
  }

  isInline(): boolean {
    return this.__inline
  }

  decorate(): JSX.Element {
    return (
      <Suspense fallback={null}>
        <EquationComponent
          equation={this.__equation}
          inline={this.__inline}
          nodeKey={this.__key}
        />
      </Suspense>
    )
  }
}

export function $createEquationNode(
  equation = "",
  inline = false
): EquationNode {
  const equationNode = new EquationNode(equation, inline)
  return $applyNodeReplacement(equationNode)
}

export function $isEquationNode(
  node: LexicalNode | null | undefined
): node is EquationNode {
  return node instanceof EquationNode
}
