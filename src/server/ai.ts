import { createOpenAI } from '@ai-sdk/openai'
import { generateObject } from 'ai'
import dedent from 'dedent'
import z from 'zod'

import { countries, employeeSizes } from '@/data'
import { env } from '@/env'

const openai = createOpenAI({
  apiKey: env.OPENAI_API_KEY,
  organization: env.OPENAI_ORG_ID,
})

export async function fixCompanyData(raw: Record<string, string | null>) {
  const result = await generateObject({
    model: openai('gpt-4o-mini'),
    mode: 'json',
    output: 'object',
    schema: z.object({
      company: z
        .object({
          name: z
            .string()
            .describe('The name of the company. Example: "Google"'),
          domain: z
            .string()
            .describe('The domain of the company. Example: "google.com"'),
          city: z
            .string()
            .nullable()
            .describe(
              'The city the company is located in. Example: "San Francisco"'
            ),
          country: z
            .enum(countries.map((c) => c.name))
            .describe(
              'The country the company is located in. Example: "United States"'
            ),
          employeeSize: z
            .enum(employeeSizes)
            .describe('The employee size of the company. Example: "51-200"'),
        })
        .nullable()
        .describe(
          'The normalized company data row. If the row is not a company or a required field is missing, return `company: null`.'
        ),
    }),
    system: dedent`
      You are an expert data scientist that helps to clean, normalize and enrich company data. Your task is to take a raw company data row and return a normalized company data row. Each row should be trimmed and cleaned. Base your decisions purely on the provided data. Do not make assumptions and make sure to return the correct values for each field. For any invalid values, return \`{ company: null }\` for the given field.

      Parsing guidelines:
      <domain>
        The company domain should be a valid hostname. If the domain is not provided or is not a valid hostname, return \`{ domain: null }\`. If the domain is formatted incorrectly, you may try to fix it and return the corrected string. Example: "https://googlecom" should return \`{ domain: "google.com" }\`.
      </domain>

      <city>
        The city where the company is located. If the city is not provided, return \`{ city: null }\`. This field may include a full address which, in that case, you should extract the city name and, optionally, the country if it is provided. Example: "San Francisco, CA, USA" should return \`{ city: "San Francisco", country: "United States" }\`.
      </city>

      <country>
        The country where the company is located. If the country is not provided, return \`{ country: null }\` unless the city is provided and includes a country name. This field may include a full address which, in that case, you should extract the country name. Example: "San Francisco, CA, USA" > \`{ city: "San Francisco", country: "United States" }\`. The returned country should be a valid country name from the list of countries: ${countries.map((c) => c.name).join(', ')}.
      </country>

      <employee_size>
        The size range of employees working at the company. The input value may include unformatted numbers, ranges or other text. You should extract the number range from the text based on if the text is: a specific number "151", a range "100-200", a minimum number "100+", a maximum number "<200". The returned size should be a valid value from this list: ${employeeSizes.map((s) => `"${s}"`).join(' ')}. Do not return any other text that is not included in the previous list.
      </employee_size>
    `,
    prompt: `The raw data row to fix is: ${JSON.stringify(raw)}`,
  })

  return result.object.company
}
