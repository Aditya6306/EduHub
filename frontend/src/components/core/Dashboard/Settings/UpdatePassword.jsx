
import { useState } from "react"
import { useForm } from "react-hook-form"

import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai"

import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "../../../../utils/toast"

import {
  changePassword,
} from "../../../../services/operations/SettingsAPI"


export default function UpdatePassword() {

  const { token } = useSelector((state) => state.auth)

  const navigate = useNavigate()


  const [showPasswords, setShowPasswords] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  })


  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })


  // Toggle password visibility

  const togglePassword = (field) => {

    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }


  // Submit password update

  const submitPasswordForm = async (data) => {

    if (!token) {

      toast.error("Please login to continue")

      return
    }

    try {

      await changePassword(token, data)

      reset()

      setShowPasswords({
        oldPassword: false,
        newPassword: false,
        confirmPassword: false,
      })

    } catch (error) {

      const backendErrors =
        error?.response?.data?.errors

      const message =
        error?.response?.data?.message ||
        error.message ||
        "Could not change password"


      // Handle field-specific validation errors

      if (
        backendErrors &&
        Object.keys(backendErrors).length > 0
      ) {

        Object.entries(backendErrors).forEach(
          ([field, fieldMessage]) => {

            if (
              [
                "oldPassword",
                "newPassword",
                "confirmPassword",
              ].includes(field)
            ) {

              setError(field, {
                type: "server",
                message: fieldMessage,
              })

            } else {

              toast.error(fieldMessage)
            }
          }
        )

        return
      }


      // Handle service-layer errors

      if (message === "Old password is incorrect") {

        setError("oldPassword", {
          type: "server",
          message,
        })

      } else if (
        message ===
        "New password and confirm password do not match"
      ) {

        setError("confirmPassword", {
          type: "server",
          message,
        })

      } else if (
        message ===
        "New password must be different from old password" ||
        message ===
        "Password cannot exceed 72 UTF-8 bytes"
      ) {

        setError("newPassword", {
          type: "server",
          message,
        })

      } else {

        toast.error(message)
      }
    }
  }


  const passwordFields = [

    {
      name: "oldPassword",
      label: "Current Password",
      autoComplete: "current-password",
      rules: {
        required: "Current password is required",
      },
    },

    {
      name: "newPassword",
      label: "New Password",
      autoComplete: "new-password",
      rules: {
        required: "New password is required",

        minLength: {
          value: 8,
          message: "Password must contain at least 8 characters",
        },

        maxLength: {
          value: 72,
          message: "Password cannot exceed 72 characters",
        },

        deps: ["confirmPassword"],

        validate: {

          notBlank: (value) =>
            value.trim().length > 0 ||
            "Password cannot be blank",

          byteLength: (value) =>
            new TextEncoder().encode(value).length <= 72 ||
            "Password cannot exceed 72 UTF-8 bytes",

          differentPassword: (value) =>
            value !== getValues("oldPassword") ||
            "New password must be different from old password",
        },
      },
    },

    {
      name: "confirmPassword",
      label: "Confirm Password",
      autoComplete: "new-password",
      rules: {
        required: "Confirm password is required",

        validate: (value) =>
          value === getValues("newPassword") ||
          "Passwords do not match",
      },
    },
  ]


  return (

    <form
      noValidate
      onSubmit={handleSubmit(submitPasswordForm)}
    >

      <div className="my-10 flex flex-col gap-y-6 rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-8 px-12">

        <h2 className="text-lg font-semibold text-richblack-5">
          Password
        </h2>


        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {passwordFields.map((field) => (

            <div
              key={field.name}
              className="flex flex-col gap-2"
            >

              <label
                htmlFor={field.name}
                className="lable-style"
              >
                {field.label}
              </label>


              <div className="relative">

                <input
                  type={
                    showPasswords[field.name]
                      ? "text"
                      : "password"
                  }
                  id={field.name}
                  placeholder={`Enter ${field.label}`}
                  autoComplete={field.autoComplete}
                  className="form-style w-full pr-12"
                  disabled={isSubmitting}
                  {...register(field.name, field.rules)}
                />

                <button
                  type="button"
                  aria-label={
                    showPasswords[field.name]
                      ? `Hide ${field.label}`
                      : `Show ${field.label}`
                  }
                  onClick={() =>
                    togglePassword(field.name)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >

                  {showPasswords[field.name] ? (

                    <AiOutlineEyeInvisible
                      fontSize={24}
                      fill="#AFB2BF"
                    />

                  ) : (

                    <AiOutlineEye
                      fontSize={24}
                      fill="#AFB2BF"
                    />

                  )}

                </button>

              </div>


              {errors[field.name] && (

                <span className="text-xs text-yellow-100">

                  {errors[field.name].message}

                </span>

              )}

            </div>

          ))}

        </div>

      </div>


      <div className="flex justify-end gap-2">

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() =>
            navigate("/dashboard/my-profile")
          }
          className="rounded-md bg-richblack-700 py-2 px-5 font-semibold text-richblack-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-yellow-50 py-2 px-5 font-semibold text-richblack-900 disabled:opacity-50"
        >

          {isSubmitting ? "Updating..." : "Update"}

        </button>

      </div>

    </form>
  )
}
