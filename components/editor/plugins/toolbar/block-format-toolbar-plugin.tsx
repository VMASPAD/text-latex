"use client"

import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  $isListNode,
  ListNode,
} from "@lexical/list"
import { $createHeadingNode, $isHeadingNode, HeadingTagType, $createQuoteNode } from "@lexical/rich-text"
import { $setBlocksType } from "@lexical/selection"
import { $findMatchingParent, $getNearestNodeOfType } from "@lexical/utils"
import { $createCodeNode } from "@lexical/code"
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  BaseSelection,
} from "lexical"

import { useToolbarContext } from "@/components/editor/context/toolbar-context"
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar"
import { blockTypeToBlockName } from "@/components/editor/plugins/toolbar/block-format/block-format-data"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

export function BlockFormatDropDown({
  children,
}: {
  children?: React.ReactNode
}) {
  const { activeEditor, blockType, setBlockType } = useToolbarContext()

  function $updateToolbar(selection: BaseSelection) {
    if ($isRangeSelection(selection)) {
      const anchorNode = selection.anchor.getNode()
      let element =
        anchorNode.getKey() === "root"
          ? anchorNode
          : $findMatchingParent(anchorNode, (e) => {
              const parent = e.getParent()
              return parent !== null && $isRootOrShadowRoot(parent)
            })

      if (element === null) {
        element = anchorNode.getTopLevelElementOrThrow()
      }

      const elementKey = element.getKey()
      const elementDOM = activeEditor.getElementByKey(elementKey)

      if (elementDOM !== null) {
        if ($isListNode(element)) {
          const parentList = $getNearestNodeOfType<ListNode>(
            anchorNode,
            ListNode
          )
          const type = parentList
            ? parentList.getListType()
            : element.getListType()
          setBlockType(type)
        } else {
          const type = $isHeadingNode(element)
            ? element.getTag()
            : element.getType()
          if (type in blockTypeToBlockName) {
            setBlockType(type as keyof typeof blockTypeToBlockName)
          }
        }
      }
    }
  }

  useUpdateToolbarHandler($updateToolbar)

  const formatParagraph = () => {
    activeEditor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createParagraphNode())
      }
    })
  }

  const formatHeading = (headingSize: HeadingTagType) => {
    activeEditor.update(() => {
      const selection = $getSelection()
      $setBlocksType(selection, () => $createHeadingNode(headingSize))
    })
  }

  const formatBulletList = () => {
    if (blockType !== "bullet") {
      activeEditor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
    } else {
      formatParagraph()
    }
  }

  const formatNumberedList = () => {
    if (blockType !== "number") {
      activeEditor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
    } else {
      formatParagraph()
    }
  }

  const formatCheckList = () => {
    if (blockType !== "check") {
      activeEditor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined)
    } else {
      formatParagraph()
    }
  }

  const formatCode = () => {
    if (blockType !== "code") {
      activeEditor.update(() => {
        let selection = $getSelection()
        if (selection !== null) {
          if (selection.isCollapsed()) {
            $setBlocksType(selection, () => $createCodeNode())
          } else {
            const textContent = selection.getTextContent()
            const codeNode = $createCodeNode()
            selection.insertNodes([codeNode])
            selection = $getSelection()
            if ($isRangeSelection(selection)) {
              selection.insertRawText(textContent)
            }
          }
        }
      })
    }
  }

  const formatQuote = () => {
    if (blockType !== "quote") {
      activeEditor.update(() => {
        const selection = $getSelection()
        $setBlocksType(selection, () => $createQuoteNode())
      })
    }
  }

  const handleValueChange = (value: string) => {
    console.log("Value changed to:", value)
    switch (value) {
      case "paragraph":
        formatParagraph()
        break
      case "h1":
        formatHeading("h1")
        break
      case "h2":
        formatHeading("h2")
        break
      case "h3":
        formatHeading("h3")
        break
      case "bullet":
        formatBulletList()
        break
      case "number":
        formatNumberedList()
        break
      case "check":
        formatCheckList()
        break
      case "code":
        formatCode()
        break
      case "quote":
        formatQuote()
        break
    }
  }

  return (
    <Select value={blockType} onValueChange={handleValueChange}>
      <SelectTrigger className="h-8! w-min gap-1">
        {blockTypeToBlockName[blockType].icon}
        <span>{blockTypeToBlockName[blockType].label}</span>
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={4}>
        <SelectGroup>
          {children ?? (
            <>
              <SelectItem value="paragraph">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.paragraph.icon}
                  {blockTypeToBlockName.paragraph.label}
                </div>
              </SelectItem>
              <SelectItem value="h1">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.h1.icon}
                  {blockTypeToBlockName.h1.label}
                </div>
              </SelectItem>
              <SelectItem value="h2">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.h2.icon}
                  {blockTypeToBlockName.h2.label}
                </div>
              </SelectItem>
              <SelectItem value="h3">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.h3.icon}
                  {blockTypeToBlockName.h3.label}
                </div>
              </SelectItem>
              <SelectItem value="number">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.number.icon}
                  {blockTypeToBlockName.number.label}
                </div>
              </SelectItem>
              <SelectItem value="bullet">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.bullet.icon}
                  {blockTypeToBlockName.bullet.label}
                </div>
              </SelectItem>
              <SelectItem value="check">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.check.icon}
                  {blockTypeToBlockName.check.label}
                </div>
              </SelectItem>
              <SelectItem value="code">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.code.icon}
                  {blockTypeToBlockName.code.label}
                </div>
              </SelectItem>
              <SelectItem value="quote">
                <div className="flex items-center gap-1 font-normal">
                  {blockTypeToBlockName.quote.icon}
                  {blockTypeToBlockName.quote.label}
                </div>
              </SelectItem>
            </>
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
