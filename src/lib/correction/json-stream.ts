/**
 * Pulls finished suggestion objects out of the model's JSON while it is
 * still being written, so each one can be shown as soon as it's complete.
 *
 * The output schema is `{ is_swedish, detected_language, suggestions: [{…}],
 * tip }`: the only array is `suggestions` and its items contain no nested
 * objects or arrays. So any object that opens at depth 3 (root object →
 * array → item) and closes again is one whole suggestion. Brackets inside
 * strings are skipped.
 *
 * Returns a function to feed text chunks to; `onItem` gets each item's raw
 * JSON text.
 */
export function createSuggestionScanner(onItem: (json: string) => void) {
  let buffer = ""
  let position = 0
  let depth = 0
  let inString = false
  let escaped = false
  let itemStart = -1

  return (chunk: string) => {
    buffer += chunk
    for (; position < buffer.length; position++) {
      const char = buffer[position]
      if (inString) {
        if (escaped) escaped = false
        else if (char === "\\") escaped = true
        else if (char === '"') inString = false
        continue
      }
      if (char === '"') {
        inString = true
      } else if (char === "{" || char === "[") {
        depth++
        if (char === "{" && depth === 3) itemStart = position
      } else if (char === "}" || char === "]") {
        if (char === "}" && depth === 3 && itemStart !== -1) {
          onItem(buffer.slice(itemStart, position + 1))
          itemStart = -1
        }
        depth--
      }
    }
  }
}
