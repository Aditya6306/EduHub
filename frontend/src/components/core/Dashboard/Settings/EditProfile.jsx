
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "../../../../utils/toast"

import { updateProfile } from "../../../../services/operations/SettingsAPI"

const genders = [
  "Male",
  "Female",
  "Non-Binary",
  "Prefer not to say",
  "Other",
]


function getProfileValues(user) {

  return {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    dateOfBirth: user?.additionalDetails?.dateOfBirth || "",
    gender: user?.additionalDetails?.gender || "",
    contactNumber: user?.additionalDetails?.contactNumber || "",
    about: user?.additionalDetails?.about || "",
  }
}


export default function EditProfile() {

  const { user } = useSelector((state) => state.profile)

  const { token } = useSelector((state) => state.auth)

  const navigate = useNavigate()

  const dispatch = useDispatch()


  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onChange",
    defaultValues: getProfileValues(user),
  })


  // Synchronize form when user information changes

  useEffect(() => {

    reset(getProfileValues(user), {
      keepDirtyValues: true,
    })

  }, [user, reset])


  // Get today's date in local time

  const today = new Date()

  const localToday =
    `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}-${String(
      today.getDate()
    ).padStart(2, "0")}`


  // Name validation

  const validateName = (value, fieldName) => {

    const name = value.trim()

    if (!name) {
      return `${fieldName} is required`
    }

    if (name.length < 2 || name.length > 50) {
      return `${fieldName} must contain 2 to 50 characters`
    }

    return true
  }


  // Submit profile information

  const submitProfileForm = async (data) => {

    if (!token) {
      toast.error("Please login to continue")
      return
    }

    try {

      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        dateOfBirth: data.dateOfBirth || null,
        gender: data.gender || null,
        contactNumber: data.contactNumber.trim() || null,
        about: data.about.trim() || null,
      }

      const updatedUser = await dispatch(
        updateProfile(token, payload)
      )

      reset(getProfileValues(updatedUser))

    } catch (error) {

      const backendErrors = error?.response?.data?.errors

      if (
        backendErrors &&
        Object.keys(backendErrors).length > 0
      ) {

        const validFields = [
          "firstName",
          "lastName",
          "dateOfBirth",
          "gender",
          "contactNumber",
          "about",
        ]

        Object.entries(backendErrors).forEach(
          ([field, message]) => {

            if (validFields.includes(field)) {

              setError(field, {
                type: "server",
                message,
              })

            } else {

              toast.error(message)
            }
          }
        )

      } else {

        toast.error(
          error?.response?.data?.message ||
          error.message ||
          "Could not update profile"
        )
      }
    }
  }


  return (

    <form
      noValidate
      onSubmit={handleSubmit(submitProfileForm)}
    >

      <div className="my-10 flex flex-col gap-y-6 rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-8 px-12">

        <h2 className="text-lg font-semibold text-richblack-5">
          Profile Information
        </h2>


        {/* First Name and Last Name */}

        <div className="flex flex-col gap-5 lg:flex-row">

          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="firstName" className="lable-style">
              First Name
            </label>

            <input
              type="text"
              id="firstName"
              placeholder="Enter first name"
              className="form-style"
              disabled={isSubmitting}
              {...register("firstName", {
                validate: (value) =>
                  validateName(value, "First name"),
              })}
            />

            {errors.firstName && (
              <span className="text-xs text-yellow-100">
                {errors.firstName.message}
              </span>
            )}

          </div>


          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="lastName" className="lable-style">
              Last Name
            </label>

            <input
              type="text"
              id="lastName"
              placeholder="Enter last name"
              className="form-style"
              disabled={isSubmitting}
              {...register("lastName", {
                validate: (value) =>
                  validateName(value, "Last name"),
              })}
            />

            {errors.lastName && (
              <span className="text-xs text-yellow-100">
                {errors.lastName.message}
              </span>
            )}

          </div>

        </div>


        {/* Date of Birth and Gender */}

        <div className="flex flex-col gap-5 lg:flex-row">

          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="dateOfBirth" className="lable-style">
              Date of Birth
            </label>

            <input
              type="date"
              id="dateOfBirth"
              className="form-style"
              disabled={isSubmitting}
              {...register("dateOfBirth", {
                validate: (value) =>
                  !value ||
                  value < localToday ||
                  "Date of birth must be in the past",
              })}
            />

            {errors.dateOfBirth && (
              <span className="text-xs text-yellow-100">
                {errors.dateOfBirth.message}
              </span>
            )}

          </div>


          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="gender" className="lable-style">
              Gender
            </label>

            <select
              id="gender"
              className="form-style"
              disabled={isSubmitting}
              {...register("gender", {
                validate: (value) =>
                  !value ||
                  genders.includes(value) ||
                  "Please select a valid gender",
              })}
            >

              <option value="">Select gender</option>

              {genders.map((gender) => (

                <option key={gender} value={gender}>
                  {gender}
                </option>

              ))}

            </select>

            {errors.gender && (
              <span className="text-xs text-yellow-100">
                {errors.gender.message}
              </span>
            )}

          </div>

        </div>


        {/* Contact Number and About */}

        <div className="flex flex-col gap-5 lg:flex-row">

          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="contactNumber" className="lable-style">
              Contact Number
            </label>

            <input
              type="tel"
              id="contactNumber"
              placeholder="Enter contact number"
              className="form-style"
              disabled={isSubmitting}
              {...register("contactNumber", {
                validate: (value) =>
                  !value.trim() ||
                  /^\+?[0-9]{10,15}$/.test(value.trim()) ||
                  "Please enter a valid contact number",
              })}
            />

            {errors.contactNumber && (
              <span className="text-xs text-yellow-100">
                {errors.contactNumber.message}
              </span>
            )}

          </div>


          <div className="flex flex-col gap-2 lg:w-[48%]">

            <label htmlFor="about" className="lable-style">
              About
            </label>

            <textarea
              id="about"
              placeholder="Enter bio details"
              className="form-style"
              rows={3}
              disabled={isSubmitting}
              {...register("about", {
                maxLength: {
                  value: 1000,
                  message: "About cannot exceed 1000 characters",
                },
              })}
            />

            {errors.about && (
              <span className="text-xs text-yellow-100">
                {errors.about.message}
              </span>
            )}

          </div>

        </div>

      </div>


      {/* Action Buttons */}

      <div className="flex justify-end gap-2">

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => navigate("/dashboard/my-profile")}
          className="rounded-md bg-richblack-700 py-2 px-5 font-semibold text-richblack-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-yellow-50 py-2 px-5 font-semibold text-richblack-900 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </button>

      </div>

    </form>
  )
}
