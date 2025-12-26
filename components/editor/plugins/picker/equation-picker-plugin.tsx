import { FunctionSquareIcon } from "lucide-react"

import { ComponentPickerOption } from "@/components/editor/plugins/picker/component-picker-option"
import { INSERT_EQUATION_COMMAND } from "@/components/editor/plugins/equations-plugin"

export function InlineEquationPickerPlugin() {
  return new ComponentPickerOption("Inline Equation", {
    icon: <FunctionSquareIcon className="size-4" />,
    keywords: ["equation", "math", "latex", "formula", "inline"],
    onSelect: (_, editor) => {
      editor.dispatchCommand(INSERT_EQUATION_COMMAND, {
        equation: "E = mc^2",
        inline: true,
      })
    },
  })
}

export function BlockEquationPickerPlugin() {
  return new ComponentPickerOption("Block Equation", {
    icon: <FunctionSquareIcon className="size-4" />,
    keywords: ["equation", "math", "latex", "formula", "block", "display"],
    onSelect: (_, editor) => {
      editor.dispatchCommand(INSERT_EQUATION_COMMAND, {
        equation: "\\int_{a}^{b} f(x) \\, dx = F(b) - F(a)",
        inline: false,
      })
    },
  })
}
