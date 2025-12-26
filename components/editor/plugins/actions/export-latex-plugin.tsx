"use client"

import { useState } from "react"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { FileTextIcon, FileJsonIcon, FileDown } from "lucide-react"

import {
  exportLatexFile,
  ExportOptions,
} from "@/components/editor/utils/latex-exporter"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export function ExportLatexPlugin() {
  const [editor] = useLexicalComposerContext()
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"latex" | "json">("latex")
  const [options, setOptions] = useState<ExportOptions>({
    documentClass: "article",
    fontSize: "12pt",
    title: "",
    author: "",
    date: "today",
    includeTableOfContents: false,
  })
  const [latexFilename, setLatexFilename] = useState("document.tex")
  const [jsonFilename, setJsonFilename] = useState("document.json")

  const handleExportLatex = () => {
    exportLatexFile(editor, latexFilename, options)
    setOpen(false)
  }

  const handleExportJson = () => {
    const editorState = editor.getEditorState()
    const json = JSON.stringify(editorState.toJSON(), null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = jsonFilename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="p-2"
              aria-label="Export Document"
            >
              <FileDown className="size-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Export Document</TooltipContent>
      </Tooltip>

      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Export Document</DialogTitle>
          <DialogDescription>
            Choose export format and configure options.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "latex" | "json")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="latex" className="gap-2">
              <FileTextIcon className="h-4 w-4" />
              LaTeX
            </TabsTrigger>
            <TabsTrigger value="json" className="gap-2">
              <FileJsonIcon className="h-4 w-4" />
              Lexical JSON
            </TabsTrigger>
          </TabsList>

          <TabsContent value="latex" className="space-y-4 mt-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="latex-filename" className="text-right">
                Filename
              </Label>
              <Input
                id="latex-filename"
                value={latexFilename}
                onChange={(e) => setLatexFilename(e.target.value)}
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={options.title || ""}
                onChange={(e) =>
                  setOptions({ ...options, title: e.target.value })
                }
                placeholder="Document title"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="author" className="text-right">
                Author
              </Label>
              <Input
                id="author"
                value={options.author || ""}
                onChange={(e) =>
                  setOptions({ ...options, author: e.target.value })
                }
                placeholder="Author name"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="documentClass" className="text-right">
                Document Class
              </Label>
              <Select
                value={options.documentClass}
                onValueChange={(value) =>
                  setOptions({
                    ...options,
                    documentClass: value as ExportOptions["documentClass"],
                  })
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="article">Article</SelectItem>
                  <SelectItem value="report">Report</SelectItem>
                  <SelectItem value="book">Book</SelectItem>
                  <SelectItem value="letter">Letter</SelectItem>
                  <SelectItem value="beamer">Beamer (Slides)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fontSize" className="text-right">
                Font Size
              </Label>
              <Select
                value={options.fontSize}
                onValueChange={(value) =>
                  setOptions({
                    ...options,
                    fontSize: value as ExportOptions["fontSize"],
                  })
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="10pt">10pt</SelectItem>
                  <SelectItem value="11pt">11pt</SelectItem>
                  <SelectItem value="12pt">12pt</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="toc" className="text-right">
                Table of Contents
              </Label>
              <div className="col-span-3 flex items-center">
                <input
                  type="checkbox"
                  id="toc"
                  checked={options.includeTableOfContents}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      includeTableOfContents: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
                <label htmlFor="toc" className="ml-2 text-sm text-muted-foreground">
                  Include table of contents
                </label>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="json" className="space-y-4 mt-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="json-filename" className="text-right">
                Filename
              </Label>
              <Input
                id="json-filename"
                value={jsonFilename}
                onChange={(e) => setJsonFilename(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                Export the editor state as a Lexical JSON file. This format preserves
                all editor content and can be imported back into the editor later.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={activeTab === "latex" ? handleExportLatex : handleExportJson}>
            Export {activeTab === "latex" ? "LaTeX" : "JSON"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
