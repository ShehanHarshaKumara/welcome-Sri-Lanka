
const fs = require("node:fs")
const path = require("node:path")
const ts = require("typescript")
const settings = ts.readConfigFile("tsconfig.json", ts.sys.readFile)
const config = ts.parseJsonConfigFileContent(settings.config, ts.sys, ".")
const program = ts.createProgram(config.fileNames, config.options)
const checker = program.getTypeChecker()
const catalog = new Map()
const displayExprs = new Map()
const templates = []
const shouldWrite = process.argv.includes("--write")
const attrs = new Set(["aria-label", "aria-description", "aria-valuetext", "alt", "fallbackAlt", "title", "placeholder", "label", "text"])
const ignoredFiles = new Set(["VehicleMotionBanner.tsx"])
const safeRaw = /^(?:date|time|hour|minute|recipient|contactDetails\.(email|phone)|entry\.(message|display_name)|(?:(?:review|REVIEWS\[0\])\.(?:name|flag))|LANGUAGES\.find.*\.flag|l\.(?:label|flag)|language\.(label|code)(?:\.toUpperCase\(\))?|text|character|(?:[\w.]+\.)?icon|(?:experience|selected)\.number|s\.value|tour\.(?:price|rating)|selectedTour\.price|activeMapPlace\.rating|averageRating|"[★☆]"\.repeat\(.+\))$/
const technical = /(?:(?:^|\s)(?:[a-z]+:)*-?(?:(?:p|m)[trblxy]?|gap|leading|translate|rotate|rounded|inset|tracking|shadow|scale|items|justify|text|bg|font|opacity|min|max|w|h|top|bottom|left|right|pointer|outline|border|grid|flex|scroll|overflow|z|aspect|col|row|self|duration|object)-[a-z0-9[#]|^https?:|^[./#]|@|\\|\.jpg|\.jpeg|\.webp|\.png|\.avif|\.svg|\.mp4|^--)/i
function decode(s) {
  return s.replace(/&(?:amp|apos|quot|lt|gt|nbsp|#39|#x27);/g, (entity) => ({
    "&amp;": "&", "&apos;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&nbsp;": "\u00a0", "&#39;": "'", "&#x27;": "'",
  })[entity])
}
function clean(s) {
  return s.replace(/\s+/g, " ").trim()
}
function add(s, source) {
  const key = clean(s)
  const places = catalog.get(key) ?? new Set()
  places.add(source)
  catalog.set(key, places)
  return key
}
function templateParts(node) {
  return {
    values: node.templateSpans.map(span => span.expression),
    key: node.head.text + node.templateSpans.map((span, i) => "{" + i + "}" + span.literal.text).join("")
  }
}
function isString(node) {
  const type = checker.getTypeAtLocation(node)
  const types = type.isUnion() ? type.types : [type]
  return types.some(t => !!(t.flags & ts.TypeFlags.StringLike)) &&
    types.every(t => !!(t.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.Undefined | ts.TypeFlags.Null)))
}
function isToolText(literal) {
  return /[a-zA-Z]/.test(literal) && !technical.test(literal) &&
    (/[A-Z]/.test(literal) || /\w[\s:’'·—–-]+\w/.test(literal)) &&
    !/^(?:[A-Z0-9]{1,2}|[0-9a-f]{5,8}|[a-zA-Z0-9]+[-_][a-zA-Z0-9_-]+)$/.test(literal)
}
const files = program.getSourceFiles().filter(f => /[/\\]src[/\\].+\.tsx$/.test(path.resolve(f.fileName)) && !ignoredFiles.has(path.basename(f.fileName)))
for (const f of files) {
  const filename = path.basename(f.fileName)
  const source = f.text
  const updates = []
  const withHook = new Set()
  const src = node => node.getText(f)
  const loc = node => filename + ":" + (f.getLineAndCharacterOfPosition(node.getStart(f)).line + 1)
  const change = (node, value, anchor = node, whole = false) => {
    let parent = anchor.parent
    while (parent && !ts.isFunctionDeclaration(parent)) parent = parent.parent
    if (!parent?.body) throw new Error("No function for " + loc(node))
    withHook.add(parent.body.getStart(f) + 1)
    updates.push([whole ? node.pos : node.getStart(f), node.end, value])
  }
  const literal = (s, node) => JSON.stringify(add(s, loc(node)))
  const formatPart = (node) => {
    const raw = src(node)
    if (ts.isStringLiteral(node) && /[a-zA-Z]/.test(node.text)) return "t(" + literal(node.text, node) + ")"
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node) || ts.isIdentifier(node)) {
      if (isString(node) && !safeRaw.test(raw)) return "t(" + raw + ")"
    }
    return raw
  }
  function display(node, inAttribute = false) {
    if (!node) return
    const raw = src(node)
    if (ts.isStringLiteralLike(node)) {
      if (/[a-zA-Z]/.test(node.text) && !technical.test(node.text)) {
        if (inAttribute) change(node, "{t(" + literal(decode(node.text), node) + ")}")
        else change(node, "t(" + literal(node.text, node) + ")")
      }
      return
    }
    if (ts.isTemplateExpression(node)) {
      const { key, values } = templateParts(node)
      if (/[a-zA-Z]/.test(key) && !technical.test(key)) {
        const params = values.map(formatPart).join(", ")
        change(node, "t(" + literal(key, node) + ", " + params + ")")
      } else {
        for (const value of values) display(value)
      }
      return
    }
    if (ts.isConditionalExpression(node)) {
      display(node.whenTrue)
      display(node.whenFalse)
      return
    }
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) {
      if (node.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) display(node.left)
      display(node.right)
      return
    }
    if (ts.isParenthesizedExpression(node)) {
      display(node.expression)
      return
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ["map", "flatMap"].includes(node.expression.name.text)) {
      for (const arg of node.arguments) {
        if (!ts.isArrowFunction(arg)) continue
        if (!ts.isBlock(arg.body)) display(arg.body)
      }
      return
    }
    if (!isString(node) || safeRaw.test(raw) || /^(?:t\(|homeText\(|String\(|dateFormat\.|timeFormat\(|[A-Za-z.]+\.format\(|[A-Za-z.]+\.toFixed\()/.test(raw)) return
    displayExprs.set(loc(node) + " " + raw, raw)
    const lower = raw.match(/^(.+)\.toLowerCase\(\)$/)
    change(node, lower ? "(lang === \"en\" ? " + raw + " : t(" + lower[1] + "))" : "t(" + raw + ")")
  }
  function visit(node) {
    if (ts.isJsxText(node) && /[a-zA-Z]/.test(node.text)) {
      const decoded = decode(node.text)
      const value = clean(decoded)
      const leadingSpace = /^[ \t]/.test(decoded) ? '{" "}' : ""
      const trailingSpace = /[ \t]$/.test(decoded) && !/\n[ \t]*$/.test(decoded) ? '{" "}' : ""
      const leadingIndent = decoded.match(/^\s*\n[\t ]*/)?.[0] ?? leadingSpace
      const trailingIndent = decoded.match(/\n[\t ]*$/)?.[0] ?? trailingSpace
      change(node, leadingIndent + "{t(" + literal(value, node) + ")}" + trailingIndent, node, true)
    }
    if (ts.isJsxAttribute(node) && attrs.has(node.name.getText(f))) {
      if (node.initializer && ts.isJsxExpression(node.initializer)) display(node.initializer.expression)
      else display(node.initializer, true)
    }
    if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) display(node.expression)
    if (ts.isStringLiteralLike(node) && !ts.isJsxAttribute(node.parent) && !ts.isImportDeclaration(node.parent) && !ts.isLiteralTypeNode(node.parent)) {
      const value = clean(node.text)
      if (isToolText(value) && !/^[a-z][a-z]+[A-Z][A-Za-z]+$/.test(value)) add(value, loc(node))
    }
    if (ts.isTemplateExpression(node)) {
      const { key } = templateParts(node)
      if (/[a-zA-Z]/.test(key) && !technical.test(key)) templates.push([loc(node), key])
    }
    node.forEachChild(visit)
  }
  visit(f)
  if (!shouldWrite || !updates.length) continue
  for (const pos of withHook) {
    const usedLang = updates.some(([start, , repl]) => start >= pos && repl.includes("lang ==="))
    updates.push([pos, pos, "\n  const { t" + (usedLang && filename === "TourPicker.tsx" ? ", lang" : "") + " } = useLocale()"])
  }
  const importPath = filename === "App.tsx" ? "./locale" : "../locale"
  updates.push([0, 0, "import { useLocale } from " + JSON.stringify(importPath) + "\n"])
  let output = source
  const seen = new Set()
  for (const [start, end, value] of updates.sort((a,b) => b[0] - a[0])) {
    const key = start + ":" + end
    if (seen.has(key)) continue
    seen.add(key)
    output = output.slice(0, start) + value + output.slice(end)
  }
  fs.writeFileSync(f.fileName, output)
}
fs.writeFileSync("work/locale-source.json", JSON.stringify(Object.fromEntries([...catalog].sort(([a],[b]) => a.localeCompare(b)).map(([key, files])=>[key,[...files]])), null, 2))
fs.writeFileSync("work/locale-audit.json", JSON.stringify({ expressions: [...displayExprs.keys()], templates }, null, 2))
console.log(catalog.size + " candidates across " + files.length + " files")

