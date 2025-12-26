"use client"

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { FunctionSquareIcon } from "lucide-react"

import { INSERT_EQUATION_COMMAND } from "@/components/editor/plugins/equations-plugin"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function EquationToolbarPlugin() {
  const [editor] = useLexicalComposerContext()

  const insertInlineEquation = () => {
    editor.dispatchCommand(INSERT_EQUATION_COMMAND, {
      equation: "E = mc^2",
      inline: true,
    })
  }

  const insertBlockEquation = () => {
    editor.dispatchCommand(INSERT_EQUATION_COMMAND, {
      equation: "\\int_{a}^{b} f(x) \\, dx = F(b) - F(a)",
      inline: false,
    })
  }

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" className="size-8">
              <FunctionSquareIcon className="size-4" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Insert Equation</TooltipContent>
      </Tooltip>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={insertInlineEquation}>
          <span>Inline Equation</span>
          <span className="ml-2 text-xs text-muted-foreground">
            E = mc²
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={insertBlockEquation}>
          <span>Block Equation</span>
          <span className="ml-2 text-xs text-muted-foreground">∫ f(x) dx</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
