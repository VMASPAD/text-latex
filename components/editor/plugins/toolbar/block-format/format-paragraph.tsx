import { $setBlocksType } from "@lexical/selection"
import { $createParagraphNode, $getSelection, $isRangeSelection } from "lexical"
import { TextIcon } from "lucide-react"

import { useToolbarContext } from "@/components/editor/context/toolbar-context"
import { SelectItem } from "@/components/ui/select"

// Este componente ya no se usa directamente.
// La lógica de formateo está ahora en BlockFormatDropDown.
// Se mantiene por compatibilidad si se quiere usar con children personalizados.

export function FormatParagraph() {
  const { activeEditor, blockType } = useToolbarContext()

  const formatParagraph = () => {
    if (blockType !== "paragraph") {
      activeEditor.update(() => {
        const selection = $getSelection()
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => $createParagraphNode())
        }
      })
    }
  }

  return (
    <SelectItem value="paragraph">
      <div className="flex items-center gap-1 font-normal">
        <TextIcon className="size-4" />
        Paragraph
      </div>
    </SelectItem>
  )
}
