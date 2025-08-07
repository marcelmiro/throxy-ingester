import { z } from 'zod'
import { employeeSizes } from './data'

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
