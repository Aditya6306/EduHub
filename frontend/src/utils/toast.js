import { toast as hotToast } from "react-hot-toast"

// Reuse the same notification for repeated messages instead of stacking copies.
// Explicit IDs remain available for callers that update an existing toast.
const withMessageId = (type, notify) => (message, options = {}) => {
  if (typeof message !== "string" || options.id != null) {
    return notify(message, options)
  }
  return notify(message, { ...options, id: `eduhub:${type}:${message}` })
}

export const toast = Object.assign(
  withMessageId("default", (message, options) => hotToast(message, options)),
  hotToast,
  {
    success: withMessageId("success", (message, options) => hotToast.success(message, options)),
    error: withMessageId("error", (message, options) => hotToast.error(message, options)),
  }
)

export default toast
