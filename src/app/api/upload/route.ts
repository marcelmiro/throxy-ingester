import { NextResponse } from 'next/server'
import z from 'zod'
import { countries, countryNameMapper, employeeSizes } from '@/data'
import { parseCsv } from '@/lib/csv-parser'
import { fixCompanyData } from '@/server/ai'
import { db } from '@/server/db'
import { companies } from '@/server/db/schema'
import { domainSchema } from '@/validation'

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || ''
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Expected multipart/form-data content type' },
        { status: 400 }
      )
    }

    const form = await request.formData()
    const file = form.get('file') ?? form.get('csv')

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Missing file field. Use field name "file" or "csv".' },
        { status: 400 }
      )
    }

    const buffer = await file.arrayBuffer()
    const text = new TextDecoder('utf-8', { fatal: false }).decode(buffer)

    // Convert CSV to JSON
    const rawData = parseCsv(text)

    // Normalize each row - RowNormalizer will try to clean and normalize the data
    // and ignore duplicate rows by company name.
    const normalizer = new RowNormalizer()
    const normalizedData = rawData.map((raw) => ({
      data: normalizer.normalize(raw),
      raw,
    }))

    // Use LLM to fix any rows that were not normalized correctly or rows where a normalized domain does not exist.
    const fixedDataResult = await Promise.allSettled(
      normalizedData.map<Promise<object | null>>(({ data, raw }) =>
        !data || (!data.domain && raw.domain?.trim())
          ? fixCompanyData(raw)
          : Promise.resolve(data)
      )
    )

    // Log any errors that occurred during the LLM calls.
    const errors = fixedDataResult
      .filter((r) => r.status === 'rejected')
      .map((r) => [r.reason.message, r.reason?.cause?.value])

    if (errors.length) {
      // biome-ignore lint/suspicious/noConsole: ignore
      console.error(JSON.stringify(errors))
    }

    const fixedData = fixedDataResult
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value)

    // Validate the data against the company schema
    const result = (
      await z.array(companySchema.nullable().catch(null)).parseAsync(fixedData)
    ).filter((r) => r !== null)

    // Insert all rows - database will ignore duplicates by company name.
    const inserted = await db
      .insert(companies)
      .values(
        result.map((r, i) => ({ ...r, raw: normalizedData[i]?.raw ?? {} }))
      )
      .onConflictDoNothing()

    return NextResponse.json(
      {
        rowsInserted: inserted.count,
        rowsIgnored: normalizedData.length - result.length,
        data: result,
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unexpected error' },
      { status: 500 }
    )
  }
}

class RowNormalizer {
  parsedNames: Set<string>
  employeeSizeRanges: Array<{ min: number; max: number | null; value: string }>

  constructor() {
    this.parsedNames = new Set<string>()

    this.employeeSizeRanges = employeeSizes
      .map((value) => {
        if (value.includes('+')) {
          const num = this.#numerify(value.replace('+', ''))
          return { min: num, max: null, value }
        }

        const [min, max] = value.split('-').map(Number)
        if (!(min && max)) {
          return null
        }

        return { min, max, value }
      })
      .filter((v) => v !== null)
  }

  normalize(raw: Record<string, string | null>) {
    const company = {
      name: raw.company_name,
      domain: raw.domain,
      city: raw.city,
      country: raw.country,
      employeeSize: raw.employee_size,
    }

    const name = company.name ? this.#cleanString(company.name) : null

    if (!name || this.parsedNames.has(name)) {
      return null
    }

    company.name = name

    if (company.domain) {
      company.domain = this.#cleanDomain(company.domain)
    }

    if (company.city) {
      company.city = this.#cleanCity(company.city)
    }

    if (company.country) {
      company.country = this.#cleanCountry(company.country)
    }

    if (!company.country) {
      return null
    }

    if (company.employeeSize) {
      company.employeeSize = this.#cleanEmployeeSize(company.employeeSize)
    }

    if (!company.employeeSize) {
      return null
    }

    this.parsedNames.add(company.name)
    return company
  }

  #cleanString(input: string) {
    return input
      .trim()
      .replace(/[\t\n\r\f]+/g, '')
      .replace(/\s{2,}/g, ' ')
      .normalize('NFKD')
      .replace(/\p{Dash_Punctuation}/gu, '-')
  }

  #numerify(input: string) {
    return input !== '' ? Number(String(input)) : Number.NaN
  }

  #cleanDomain(input: string) {
    const cleaned = this.#cleanString(input)
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/^https?:\/\//g, '')
      .replace(/^www\./g, '')
      .split('/')[0]

    const validation = domainSchema.safeParse(cleaned)
    return validation.success ? validation.data : null
  }

  #cleanCountry(input: string) {
    const cleanedText = this.#cleanString(input)
      .replace(/\./g, '')
      .toLowerCase()
    const key = cleanedText.replace(/[^a-z]+/g, '')

    // Find company from mapping
    if (key in countryNameMapper && countryNameMapper[key]) {
      return countryNameMapper[key]
    }

    // Find company from country code list
    const matchByCode = countries.find(
      (c) => c.code.toLowerCase() === key
    )?.name

    if (matchByCode) {
      return matchByCode
    }

    // Find company from country name list
    const matchByName = countries.find(
      (c) => c.name.toLowerCase() === cleanedText
    )?.name

    return matchByName || null
  }

  #cleanCity(input: string) {
    const cleanedText = this.#cleanString(input)

    const addressChunks = cleanedText.split(/\s*,\s*/g)
    const cityIndex = /\d/g.test(addressChunks[0] || '') ? 1 : 0
    return this.#cleanString(addressChunks[cityIndex] || '') || null
  }

  #cleanEmployeeSize(input: string) {
    const cleanedText = this.#cleanString(input).replace(/[,~\s]+/g, '')

    // Match exact number
    const num = this.#numerify(cleanedText)
    if (!Number.isNaN(num)) {
      const match = this.employeeSizeRanges.find(
        ({ min, max }) => num >= min && (!max || num <= max)
      )

      if (match) {
        return match.value
      }
    }

    // Match minimum number with smallest range
    if (cleanedText.includes('+') || />\d+/g.test(cleanedText)) {
      const num = this.#numerify(cleanedText.replace(/[+>]+/g, ''))

      const match = Number.isNaN(num)
        ? null
        : this.employeeSizeRanges.reverse().find(({ min }) => num + 1 >= min)

      if (match) {
        return match.value
      }
    }

    // Match maximum number with smallest range
    if (/^([<-]\d+)|(\d+[<-])$/g.test(cleanedText)) {
      const num = this.#numerify(cleanedText.replace(/[-<]+/g, ''))

      const match = Number.isNaN(num)
        ? null
        : this.employeeSizeRanges.find(({ max }) => !max || num - 1 <= max)

      if (match) {
        return match.value
      }
    }

    // Match range
    if (cleanedText.includes('-')) {
      const [_min, _max] = cleanedText.split('-').map(this.#numerify)

      if (_min && _max && !(Number.isNaN(_min) || Number.isNaN(_max))) {
        // Match range by min and max
        const fullMatch = this.employeeSizeRanges.find(
          ({ min, max }) => _min >= min && (!max || _max <= max)
        )

        if (fullMatch) {
          return fullMatch.value
        }
        // Match range by min number
        const partialMatch = this.employeeSizeRanges
          .reverse()
          .find(({ min }) => _min >= min)

        if (partialMatch) {
          return partialMatch.value
        }
      }
    }

    return null
  }
}

const companySchema = z.object({
  name: z.string(),
  domain: domainSchema,
  city: z.string().nullable(),
  country: z.string(),
  employeeSize: z.enum(employeeSizes),
})
