type CsvState = {
  rows: string[][]
  currentRow: string[]
  currentField: string
  insideQuotes: boolean
}

export function parseCsv(text: string) {
  const input = stripBom(text)

  const state: CsvState = {
    rows: [],
    currentRow: [],
    currentField: '',
    insideQuotes: false,
  }

  let index = 0
  while (index < input.length) {
    if (state.insideQuotes) {
      index = handleInsideQuotes(input, index, state)
      index += 1
      continue
    }
    index = handleOutsideQuotes(input, index, state)
    index += 1
  }

  if (state.currentField.length > 0 || state.currentRow.length > 0) {
    state.currentRow.push(state.currentField)
    state.rows.push(state.currentRow)
  }

  const [headerRow, ...rows] = state.rows
  const headers = (headerRow ?? []).map((h) => h.trim())

  const normalizedHeaders = headers.map((h) => h.trim())
  const width = normalizedHeaders.length
  if (width === 0) {
    return []
  }

  return rows
    .filter((r) => r.length > 0 && r.some((v) => v.trim().length > 0))
    .map((row) => {
      const record: Record<string, string | null> = {}
      for (let i = 0; i < width; i += 1) {
        const key = normalizedHeaders[i] ?? `column_${i + 1}`
        const value = row[i] ?? null
        record[key] = value === '' ? null : value
      }
      return record
    })
}

function stripBom(input: string): string {
  if (input.startsWith('\uFEFF')) {
    return input.slice(1)
  }
  return input
}

function handleInsideQuotes(
  input: string,
  index: number,
  state: CsvState
): number {
  const char = input[index]
  if (char === '"') {
    const nextChar = input[index + 1]
    if (nextChar === '"') {
      state.currentField += '"'
      return index + 1
    }
    state.insideQuotes = false
    return index
  }
  state.currentField += char
  return index
}

function handleOutsideQuotes(
  input: string,
  index: number,
  state: CsvState
): number {
  const char = input[index]
  if (char === '"') {
    state.insideQuotes = true
    return index
  }
  if (char === ',') {
    state.currentRow.push(state.currentField)
    state.currentField = ''
    return index
  }
  if (char === '\n') {
    state.currentRow.push(state.currentField)
    state.rows.push(state.currentRow)
    state.currentRow = []
    state.currentField = ''
    return index
  }
  if (char === '\r') {
    return index
  }
  state.currentField += char
  return index
}
