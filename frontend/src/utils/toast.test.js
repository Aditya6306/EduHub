import { toast as hotToast } from "react-hot-toast"
import { toast } from "./toast"

jest.mock("react-hot-toast", () => ({
  toast: { success: jest.fn(), error: jest.fn(), loading: jest.fn(), dismiss: jest.fn() },
}))

beforeEach(() => jest.clearAllMocks())

test("duplicate errors use the same toast ID", () => {
  toast.error("Unable to fetch course")
  toast.error("Unable to fetch course")
  expect(hotToast.error.mock.calls[0][1].id).toBe(hotToast.error.mock.calls[1][1].id)
})

test("different messages and severities keep distinct IDs", () => {
  toast.error("Failed")
  toast.error("Another failure")
  toast.success("Failed")
  expect(hotToast.error.mock.calls[0][1].id).not.toBe(hotToast.error.mock.calls[1][1].id)
  expect(hotToast.error.mock.calls[0][1].id).not.toBe(hotToast.success.mock.calls[0][1].id)
})

test("explicit IDs and loading lifecycle are preserved", () => {
  toast.success("Saved", { id: "save", duration: 1000 })
  expect(hotToast.success).toHaveBeenCalledWith("Saved", { id: "save", duration: 1000 })
  toast.loading("Saving...")
  toast.dismiss("save")
  expect(hotToast.loading).toHaveBeenCalledWith("Saving...")
  expect(hotToast.dismiss).toHaveBeenCalledWith("save")
})
