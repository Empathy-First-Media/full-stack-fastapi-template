type ValidationIssue = { msg: string }
type ErrorBody = { detail?: string | ValidationIssue[] }

function extractErrorMessage(err: unknown): string {
  const detail = (err as ErrorBody | null)?.detail
  if (Array.isArray(detail) && detail.length > 0) {
    return detail[0].msg
  }
  if (typeof detail === "string") {
    return detail
  }
  if (err instanceof Error) {
    return err.message
  }
  return "Something went wrong."
}

export const handleError = function (
  this: (msg: string) => void,
  err: unknown,
) {
  const errorMessage = extractErrorMessage(err)
  this(errorMessage)
}

export const getInitials = (name: string): string => {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}
