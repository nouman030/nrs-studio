import { toNestErrors, validateFieldsNatively } from '@hookform/resolvers'
import {
  appendErrors,
  type FieldError,
  type FieldValues,
  type Resolver,
} from 'react-hook-form'

type ZodLikeIssue = {
  code: string
  message: string
  path: PropertyKey[]
  unionErrors?: Array<{ errors?: ZodLikeIssue[]; issues?: ZodLikeIssue[] }>
  errors?: ZodLikeIssue[][]
}

interface ZodLikeSchema<TOutput> {
  safeParseAsync: (
    input: unknown
  ) => Promise<
    | { success: true; data: TOutput }
    | { success: false; error: { issues?: ZodLikeIssue[]; errors?: ZodLikeIssue[] } }
  >
}

function parseIssues(
  issues: ZodLikeIssue[],
  validateAllFieldCriteria: boolean
): Record<string, FieldError> {
  const errors: Record<string, FieldError> = {}
  const queue = [...issues]

  while (queue.length > 0) {
    const issue = queue.shift()!
    const path = issue.path.map(String).join('.')

    if (!errors[path]) {
      if (issue.unionErrors && issue.unionErrors.length > 0) {
        const nested =
          issue.unionErrors[0].issues?.[0] ?? issue.unionErrors[0].errors?.[0]
        if (nested) {
          errors[path] = { message: nested.message, type: nested.code }
        }
      } else {
        errors[path] = { message: issue.message, type: issue.code }
      }
    }

    if (issue.unionErrors) {
      for (const unionError of issue.unionErrors) {
        for (const subIssue of unionError.issues ?? unionError.errors ?? []) {
          queue.push(subIssue)
        }
      }
    }

    if (issue.errors) {
      for (const branch of issue.errors) {
        for (const subIssue of branch) {
          queue.push(subIssue)
        }
      }
    }

    if (validateAllFieldCriteria && errors[path]) {
      const existing = errors[path].types?.[issue.code]
      errors[path] = appendErrors(
        path,
        validateAllFieldCriteria,
        errors,
        issue.code,
        existing ? ([] as string[]).concat(existing as string[], issue.message) : issue.message
      ) as FieldError
    }
  }

  return errors
}

/**
 * React Hook Form resolver compatible with both Zod v4 (.issues) and Zod v3 (.errors).
 */
export function zodResolver<TFieldValues extends FieldValues>(
  schema: ZodLikeSchema<TFieldValues>
): Resolver<TFieldValues> {
  return async (values, _context, options) => {
    const parsed = await schema.safeParseAsync(values)
    if (parsed.success) {
      if (options.shouldUseNativeValidation) {
        validateFieldsNatively({}, options)
      }
      return {
        errors: {},
        values: parsed.data,
      }
    }

    const rawIssues = parsed.error.issues ?? parsed.error.errors ?? []
    const fieldErrors = parseIssues(
      rawIssues,
      !options.shouldUseNativeValidation && options.criteriaMode === 'all'
    )

    return {
      values: {} as Record<string, never>,
      errors: toNestErrors(fieldErrors, options),
    }
  }
}
