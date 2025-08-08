import { z } from 'zod'
import { employeeSizes } from './data'

export const domainSchema = z.preprocess(
  (v) => {
    if (typeof v === 'string') {
      let url = v.trim().toLowerCase()
      if (!url.startsWith('http')) {
        url = `https://${v}`
      }
      return url
    }
    return v
  },
  z
    .url({
      hostname: z.regexes.domain,
    })
    .transform((v) => {
      if (v) {
        try {
          const url = new URL(v)
          return url.hostname
        } catch (_e) {
          return null
        }
      }
      return v
    })
)

export const companyFilterSchema = z
  .object({
    country: z.string().optional().catch(undefined),
    employee_size: z
      .string()
      .refine((v) => employeeSizes.some((size) => size === v))
      .optional()
      .catch(undefined),
    domain: z.string().optional().catch(undefined),
  })
  .partial()
