import { $isCodeNode, CodeNode } from "@lexical/code"
import { $isLinkNode, LinkNode } from "@lexical/link"
import { $isListNode, $isListItemNode, ListNode } from "@lexical/list"
import { $isHeadingNode, $isQuoteNode, HeadingNode, QuoteNode } from "@lexical/rich-text"
import { $isTableNode, $isTableCellNode, TableNode, TableRowNode, TableCellNode } from "@lexical/table"
import {
  $getRoot,
  $isElementNode,
  $isParagraphNode,
  $isTextNode,
  ElementNode,
  LexicalEditor,
  LexicalNode,
  ParagraphNode,
  TextNode,
} from "lexical"
import { $isHorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode"
import { $isImageNode, ImageNode } from "@/components/editor/nodes/image-node"
import { $isEquationNode, EquationNode } from "@/components/editor/nodes/equation-node"

// Color conversion utilities
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

function rgbToLatexColor(color: string): string {
  if (!color || color === "inherit") return ""
  
  // Handle rgb/rgba format
  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]) / 255
    const g = parseInt(rgbMatch[2]) / 255
    const b = parseInt(rgbMatch[3]) / 255
    return `[rgb]{${r.toFixed(2)},${g.toFixed(2)},${b.toFixed(2)}}`
  }
  
  // Handle hex format
  const rgb = hexToRgb(color)
  if (rgb) {
    const r = rgb.r / 255
    const g = rgb.g / 255
    const b = rgb.b / 255
    return `[rgb]{${r.toFixed(2)},${g.toFixed(2)},${b.toFixed(2)}}`
  }
  
  // Handle named colors
  const namedColors: Record<string, string> = {
    black: "black",
    white: "white",
    red: "red",
    green: "green",
    blue: "blue",
    cyan: "cyan",
    magenta: "magenta",
    yellow: "yellow",
    gray: "gray",
    grey: "gray",
  }
  
  return namedColors[color.toLowerCase()] ? `{${namedColors[color.toLowerCase()]}}` : ""
}

// Escape special LaTeX characters
function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/</g, "\\textless{}")
    .replace(/>/g, "\\textgreater{}")
}

// Process text node with styles
function processTextNode(node: TextNode): string {
  let text = escapeLatex(node.getTextContent())
  
  // Get inline styles
  const style = node.getStyle()
  
  // Parse font-size
  const fontSizeMatch = style.match(/font-size:\s*(\d+)px/)
  const fontSize = fontSizeMatch ? parseInt(fontSizeMatch[1]) : null
  
  // Parse font-family
  const fontFamilyMatch = style.match(/font-family:\s*([^;]+)/)
  const fontFamily = fontFamilyMatch ? fontFamilyMatch[1].trim() : null
  
  // Parse color
  const colorMatch = style.match(/(?:^|;)\s*color:\s*([^;]+)/)
  const color = colorMatch ? colorMatch[1].trim() : null
  
  // Parse background-color
  const bgColorMatch = style.match(/background-color:\s*([^;]+)/)
  const bgColor = bgColorMatch ? bgColorMatch[1].trim() : null
  
  // Apply format flags
  if (node.hasFormat("bold")) {
    text = `\\textbf{${text}}`
  }
  if (node.hasFormat("italic")) {
    text = `\\textit{${text}}`
  }
  if (node.hasFormat("underline")) {
    text = `\\underline{${text}}`
  }
  if (node.hasFormat("strikethrough")) {
    text = `\\sout{${text}}`
  }
  if (node.hasFormat("code")) {
    text = `\\texttt{${text}}`
  }
  if (node.hasFormat("subscript")) {
    text = `\\textsubscript{${text}}`
  }
  if (node.hasFormat("superscript")) {
    text = `\\textsuperscript{${text}}`
  }
  
  // Apply color
  if (color) {
    const latexColor = rgbToLatexColor(color)
    if (latexColor) {
      text = `\\textcolor${latexColor}{${text}}`
    }
  }
  
  // Apply background color
  if (bgColor) {
    const latexBgColor = rgbToLatexColor(bgColor)
    if (latexBgColor) {
      text = `\\colorbox${latexBgColor}{${text}}`
    }
  }
  
  // Apply font size (approximate mapping to LaTeX sizes)
  if (fontSize) {
    if (fontSize <= 8) text = `{\\tiny ${text}}`
    else if (fontSize <= 10) text = `{\\scriptsize ${text}}`
    else if (fontSize <= 11) text = `{\\footnotesize ${text}}`
    else if (fontSize <= 12) text = `{\\small ${text}}`
    else if (fontSize <= 14) text = `{\\normalsize ${text}}`
    else if (fontSize <= 17) text = `{\\large ${text}}`
    else if (fontSize <= 20) text = `{\\Large ${text}}`
    else if (fontSize <= 25) text = `{\\LARGE ${text}}`
    else if (fontSize <= 30) text = `{\\huge ${text}}`
    else text = `{\\Huge ${text}}`
  }
  
  // Apply font family
  if (fontFamily) {
    const family = fontFamily.toLowerCase()
    if (family.includes("courier") || family.includes("mono")) {
      text = `\\texttt{${text}}`
    } else if (family.includes("times") || family.includes("serif")) {
      text = `\\textrm{${text}}`
    } else if (family.includes("arial") || family.includes("helvetica") || family.includes("sans")) {
      text = `\\textsf{${text}}`
    }
  }
  
  return text
}

// Process children of an element node
function processChildren(node: ElementNode): string {
  const children = node.getChildren()
  return children.map((child) => processNode(child)).join("")
}

// Process a heading node
function processHeading(node: HeadingNode): string {
  const tag = node.getTag()
  const content = processChildren(node)
  
  switch (tag) {
    case "h1":
      return `\\section*{${content}}\n\n`
    case "h2":
      return `\\subsection*{${content}}\n\n`
    case "h3":
      return `\\subsubsection*{${content}}\n\n`
    case "h4":
      return `\\paragraph*{${content}}\n\n`
    case "h5":
      return `\\subparagraph*{${content}}\n\n`
    case "h6":
      return `\\subparagraph*{${content}}\n\n`
    default:
      return `\\section*{${content}}\n\n`
  }
}

// Process a list node
function processList(node: ListNode, depth: number = 0): string {
  const listType = node.getListType()
  const items = node.getChildren()
  
  let envName: string
  switch (listType) {
    case "number":
      envName = "enumerate"
      break
    case "check":
      envName = "itemize"
      break
    default:
      envName = "itemize"
  }
  
  const indent = "  ".repeat(depth)
  let latex = `${indent}\\begin{${envName}}\n`
  
  for (const item of items) {
    if ($isListItemNode(item)) {
      const isChecked = item.getChecked?.()
      const checkMark = listType === "check" 
        ? (isChecked ? "$\\boxtimes$ " : "$\\square$ ")
        : ""
      
      // Check for nested lists
      const children = item.getChildren()
      let itemContent = ""
      let nestedList = ""
      
      for (const child of children) {
        if ($isListNode(child)) {
          nestedList += processList(child, depth + 1)
        } else {
          itemContent += processNode(child)
        }
      }
      
      latex += `${indent}  \\item ${checkMark}${itemContent}\n`
      if (nestedList) {
        latex += nestedList
      }
    }
  }
  
  latex += `${indent}\\end{${envName}}\n\n`
  return latex
}

// Process a quote node
function processQuote(node: QuoteNode): string {
  const content = processChildren(node)
  return `\\begin{quote}\n${content}\n\\end{quote}\n\n`
}

// Process a code node
function processCode(node: CodeNode): string {
  const language = node.getLanguage() || "text"
  const code = node.getTextContent()
  
  // Map common languages to listings language names
  const languageMap: Record<string, string> = {
    javascript: "JavaScript",
    typescript: "JavaScript",
    python: "Python",
    java: "Java",
    c: "C",
    cpp: "C++",
    csharp: "C",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
    bash: "bash",
    shell: "bash",
    json: "JavaScript",
    xml: "XML",
    php: "PHP",
    ruby: "Ruby",
    go: "Go",
    rust: "C",
    swift: "Swift",
    kotlin: "Java",
  }
  
  const lstLanguage = languageMap[language.toLowerCase()] || ""
  const languageOption = lstLanguage ? `language=${lstLanguage},` : ""
  
  return `\\begin{lstlisting}[${languageOption}basicstyle=\\ttfamily\\small,breaklines=true]\n${code}\n\\end{lstlisting}\n\n`
}

// Process a table node
function processTable(node: TableNode): string {
  const rows = node.getChildren()
  if (rows.length === 0) return ""
  
  // Determine number of columns from first row
  const firstRow = rows[0] as TableRowNode
  const numCols = firstRow.getChildren().length
  const colSpec = Array(numCols).fill("l").join("|")
  
  let latex = `\\begin{tabular}{|${colSpec}|}\n\\hline\n`
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] as TableRowNode
    const cells = row.getChildren()
    const cellContents = cells.map((cell) => {
      if ($isTableCellNode(cell)) {
        return processChildren(cell as TableCellNode)
      }
      return ""
    })
    
    latex += cellContents.join(" & ") + " \\\\\n\\hline\n"
  }
  
  latex += `\\end{tabular}\n\n`
  return latex
}

// Process an image node
function processImage(node: ImageNode): string {
  const src = node.getSrc()
  const altText = node.getAltText() || ""
  // Access the __width property directly since ImageNode doesn't have a getWidth method
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const width = (node as any).__width as "inherit" | number | undefined
  
  // Handle width specification
  let widthSpec = ""
  if (width && width !== "inherit") {
    if (typeof width === "number") {
      widthSpec = `width=${width}pt`
    }
  } else {
    widthSpec = "width=0.8\\textwidth"
  }
  
  let latex = `\\begin{figure}[h]\n\\centering\n`
  latex += `\\includegraphics[${widthSpec}]{${src}}\n`
  if (altText) {
    latex += `\\caption{${escapeLatex(altText)}}\n`
  }
  latex += `\\end{figure}\n\n`
  
  return latex
}

// Process an equation node
function processEquation(node: EquationNode): string {
  const equation = node.getEquation()
  const isInline = node.isInline()
  
  if (isInline) {
    return `$${equation}$`
  } else {
    return `\\[\n${equation}\n\\]\n\n`
  }
}

// Process a link node
function processLink(node: LinkNode): string {
  const url = node.getURL()
  const content = processChildren(node)
  return `\\href{${url}}{${content}}`
}

// Main node processor
function processNode(node: LexicalNode): string {
  if ($isTextNode(node)) {
    return processTextNode(node)
  }
  
  if ($isEquationNode(node)) {
    return processEquation(node)
  }
  
  if ($isImageNode(node)) {
    return processImage(node)
  }
  
  if ($isHorizontalRuleNode(node)) {
    return "\\noindent\\rule{\\textwidth}{0.4pt}\n\n"
  }
  
  if ($isHeadingNode(node)) {
    return processHeading(node)
  }
  
  if ($isQuoteNode(node)) {
    return processQuote(node)
  }
  
  if ($isCodeNode(node)) {
    return processCode(node)
  }
  
  if ($isListNode(node)) {
    return processList(node)
  }
  
  if ($isTableNode(node)) {
    return processTable(node)
  }
  
  if ($isLinkNode(node)) {
    return processLink(node)
  }
  
  if ($isParagraphNode(node)) {
    const content = processChildren(node as ParagraphNode)
    if (content.trim()) {
      return `${content}\n\n`
    }
    return ""
  }
  
  if ($isElementNode(node)) {
    return processChildren(node)
  }
  
  return ""
}

// Generate LaTeX preamble
function generatePreamble(options: ExportOptions): string {
  let preamble = `\\documentclass[${options.fontSize || "12pt"}]{${options.documentClass || "article"}}

% Encoding and language
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
${options.language ? `\\usepackage[${options.language}]{babel}` : ""}

% Essential packages
\\usepackage{amsmath}
\\usepackage{amssymb}
\\usepackage{graphicx}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\usepackage{listings}
\\usepackage{ulem}
\\usepackage{soul}
\\usepackage{wasysym}

% Page layout
\\usepackage[margin=1in]{geometry}

% Hyperlink setup
\\hypersetup{
  colorlinks=true,
  linkcolor=blue,
  filecolor=magenta,
  urlcolor=cyan,
}

% Code listing setup
\\lstset{
  basicstyle=\\ttfamily\\small,
  breaklines=true,
  frame=single,
  numbers=left,
  numberstyle=\\tiny,
  showstringspaces=false,
  tabsize=2,
}

`

  if (options.title) {
    preamble += `\\title{${escapeLatex(options.title)}}\n`
  }
  if (options.author) {
    preamble += `\\author{${escapeLatex(options.author)}}\n`
  }
  if (options.date) {
    preamble += `\\date{${options.date === "today" ? "\\today" : escapeLatex(options.date)}}\n`
  }

  return preamble
}

export interface ExportOptions {
  documentClass?: "article" | "report" | "book" | "letter" | "beamer"
  fontSize?: "10pt" | "11pt" | "12pt"
  language?: string
  title?: string
  author?: string
  date?: string
  includeTableOfContents?: boolean
}

// Main export function
export function $exportToLatex(
  editor: LexicalEditor,
  options: ExportOptions = {}
): string {
  let latex = ""
  
  editor.getEditorState().read(() => {
    const root = $getRoot()
    const children = root.getChildren()
    
    // Generate preamble
    latex = generatePreamble(options)
    
    // Begin document
    latex += "\\begin{document}\n\n"
    
    // Add title if specified
    if (options.title) {
      latex += "\\maketitle\n\n"
    }
    
    // Add table of contents if requested
    if (options.includeTableOfContents) {
      latex += "\\tableofcontents\n\\newpage\n\n"
    }
    
    // Process content
    for (const child of children) {
      latex += processNode(child)
    }
    
    // End document
    latex += "\\end{document}\n"
  })
  
  return latex
}

// Export as file
export function exportLatexFile(
  editor: LexicalEditor,
  filename: string = "document.tex",
  options: ExportOptions = {}
): void {
  const latex = $exportToLatex(editor, options)
  const blob = new Blob([latex], { type: "text/x-latex" })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
