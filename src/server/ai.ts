import { openai } from '@ai-sdk/openai'
import { generateObject } from 'ai'

export async function cleanData(input: string) {
  const result = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: z.object({
      name: z.string(),
      domain: z.string(),
    }),
  })
}
