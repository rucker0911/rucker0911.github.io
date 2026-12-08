/** 列出 h2、h3，id 用行號對應 ReactMarkdown 節點位置 */
export function getHeadings(markdown) {
  let fenced = false
  return markdown.split('\n').flatMap((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced
      return []
    }
    const match = !fenced && /^(#{2,3})\s+(.*\S)/.exec(line)
    if (!match) return []
    return [{ depth: match[1].length, text: match[2].replace(/\*\*|`/g, ''), id: `h-${index + 1}` }]
  })
}
