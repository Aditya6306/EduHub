
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-hot-toast"
import { HiOutlineCurrencyRupee } from "react-icons/hi"
import { MdNavigateNext } from "react-icons/md"
import { useDispatch, useSelector } from "react-redux"

import {
  addCourseDetails,
  editCourseDetails,
  fetchCourseCategories,
} from "../../../../../services/operations/courseDetailsAPI"

import {
  setCourse,
  setStep,
} from "../../../../../slices/courseSlice"

import { COURSE_STATUS } from "../../../../../utils/constants"
import IconBtn from "../../../../common/IconBtn"
import Upload from "../Upload"

const backendFieldMap = {
  courseName: "courseTitle",
  courseDescription: "courseShortDesc",
  price: "coursePrice",
  categoryId: "courseCategoryId",
  whatYouWillLearn: "courseBenefits",
  thumbnailImage: "courseImage",
}

export default function CourseInformationForm() {

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      courseTitle: "",
      courseShortDesc: "",
      coursePrice: "",
      courseCategoryId: "",
      courseBenefits: "",
      courseImage: null,
    },
  })

  const dispatch = useDispatch()

  const { token } = useSelector((state) => state.auth)

  const { course, editCourse } = useSelector(
    (state) => state.course
  )

  const [loading, setLoading] = useState(false)

  const [courseCategories, setCourseCategories] = useState([])

  // Fetch available categories
  useEffect(() => {

    const getCategories = async () => {
      setLoading(true)

      try {
        const categories = await fetchCourseCategories()

        if (Array.isArray(categories)) {
          setCourseCategories(categories)
        }
      } catch (error) {
        toast.error("Unable to fetch course categories")
      } finally {
        setLoading(false)
      }
    }

    getCategories()

  }, [])

  // Populate form when editing an existing course
  useEffect(() => {

    if (editCourse && course) {
      setValue("courseTitle", course.courseName ?? "")

      setValue(
        "courseShortDesc",
        course.courseDescription ?? ""
      )

      setValue("coursePrice", course.price ?? "")

      setValue(
        "courseBenefits",
        course.whatYouWillLearn ?? ""
      )

      setValue(
        "courseCategoryId",
        String(course.categoryId ?? "")
      )

      setValue("courseImage", course.thumbnail ?? null)
    }

  }, [editCourse, course, setValue, courseCategories])

  // Check whether the existing course has been modified
  const isFormUpdated = (data) => {

    if (!course) {
      return false
    }

    return (
      data.courseTitle.trim() !== course.courseName ||

      data.courseShortDesc.trim() !==
      course.courseDescription ||

      Number(data.coursePrice) !==
      Number(course.price) ||

      data.courseBenefits.trim() !==
      course.whatYouWillLearn ||

      Number(data.courseCategoryId) !==
      Number(course.categoryId) ||

      data.courseImage !== course.thumbnail
    )
  }

  // Course price validation
  const validatePrice = (value) => {

    const price = String(value ?? "").trim()

    if (!price) {
      return "Course price is required"
    }

    if (
      !/^-?\d+(\.\d+)?$/.test(price) ||
      !Number.isFinite(Number(price))
    ) {
      return "Course price must be a valid number"
    }

    if (Number(price) <= 0) {
      return "Course price must be greater than zero"
    }

    if (!/^-?\d+(\.\d{1,2})?$/.test(price)) {
      return "Course price can have at most 2 decimal places"
    }

    return true
  }

  // Handle create and edit course submissions
  const onSubmit = async (data) => {

    if (loading) {
      return
    }

    if (!token) {
      toast.error("Please login to continue")
      return
    }

    // Validate edit mode
    if (editCourse && !course?.id) {
      toast.error("Course details not found")
      return
    }

    // Check if any changes were made
    if (editCourse && !isFormUpdated(data)) {
      toast.error("No changes made to the form")
      return
    }

    // Validate thumbnail
    if (!editCourse && !(data.courseImage instanceof File)) {
      toast.error("Please upload a course thumbnail")
      return
    }

    setLoading(true)

    try {

      const formData = new FormData()

      // Edit existing course
      if (editCourse) {

        formData.append("id", course.id)

        if (data.courseTitle.trim() !== course.courseName) {
          formData.append(
            "courseName",
            data.courseTitle.trim()
          )
        }

        if (
          data.courseShortDesc.trim() !==
          course.courseDescription
        ) {
          formData.append(
            "courseDescription",
            data.courseShortDesc.trim()
          )
        }

        if (
          Number(data.coursePrice) !== Number(course.price)
        ) {
          formData.append(
            "price",
            Number(data.coursePrice)
          )
        }

        if (
          data.courseBenefits.trim() !==
          course.whatYouWillLearn
        ) {
          formData.append(
            "whatYouWillLearn",
            data.courseBenefits.trim()
          )
        }

        if (
          Number(data.courseCategoryId) !==
          Number(course.categoryId)
        ) {
          formData.append(
            "categoryId",
            Number(data.courseCategoryId)
          )
        }

        // Upload thumbnail only if a new file is selected
        if (data.courseImage instanceof File) {
          formData.append(
            "thumbnailImage",
            data.courseImage
          )
        }

        const result = await editCourseDetails(
          formData,
          token
        )

        if (result) {
          dispatch(setCourse(result))
          dispatch(setStep(2))
        }

        return
      }

      // Create a new course
      formData.append(
        "courseName",
        data.courseTitle.trim()
      )

      formData.append(
        "courseDescription",
        data.courseShortDesc.trim()
      )

      formData.append(
        "price",
        Number(data.coursePrice)
      )

      formData.append(
        "whatYouWillLearn",
        data.courseBenefits.trim()
      )

      formData.append(
        "categoryId",
        Number(data.courseCategoryId)
      )

      formData.append("status", COURSE_STATUS.DRAFT)

      formData.append(
        "thumbnailImage",
        data.courseImage
      )

      const result = await addCourseDetails(
        formData,
        token
      )

      if (result) {
        dispatch(setCourse(result))
        dispatch(setStep(2))
      }

    } catch (error) {

      const responseData = error?.response?.data

      const backendErrors = responseData?.errors

      let hasFieldErrors = false

      if (
        backendErrors &&
        typeof backendErrors === "object"
      ) {

        Object.entries(backendErrors).forEach(
          ([backendField, message]) => {

            const frontendField =
              backendFieldMap[backendField]

            if (frontendField) {

              setError(frontendField, {
                type: "server",
                message: message,
              })

              hasFieldErrors = true

            } else {

              toast.error(String(message))

              hasFieldErrors = true
            }
          }
        )
      }

      if (!hasFieldErrors) {

        toast.error(
          responseData?.message ||
          error?.message ||
          "Something went wrong. Please try again."
        )
      }

    } finally {

      setLoading(false)

    }
  }

  return (

    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 rounded-md border-[1px]
      border-richblack-700 bg-richblack-800 p-6"
    >

      {/* Course Title */}

      <div className="flex flex-col space-y-2">

        <label
          className="text-sm text-richblack-5"
          htmlFor="courseTitle"
        >
          Course Title
          <sup className="text-pink-200">*</sup>
        </label>

        <input
          id="courseTitle"
          type="text"
          placeholder="Enter Course Title"

          {...register("courseTitle", {
            required: "Course title is required",

            validate: {
              notBlank: (value) =>
                value.trim().length > 0 ||
                "Course title cannot contain only spaces",

              minLength: (value) =>
                value.trim().length >= 3 ||
                "Course title must contain at least 3 characters",

              maxLength: (value) =>
                value.trim().length <= 100 ||
                "Course title cannot exceed 100 characters",
            },
          })}

          aria-invalid={!!errors.courseTitle}

          className={`form-style w-full ${errors.courseTitle
              ? "border border-pink-200"
              : ""
            }`}
        />

        {errors.courseTitle && (
          <span
            role="alert"
            className="ml-2 text-xs tracking-wide text-pink-200"
          >
            {errors.courseTitle.message}
          </span>
        )}

      </div>


      {/* Course Description */}

      <div className="flex flex-col space-y-2">

        <label
          className="text-sm text-richblack-5"
          htmlFor="courseShortDesc"
        >
          Course Short Description
          <sup className="text-pink-200">*</sup>
        </label>

        <textarea
          id="courseShortDesc"
          placeholder="Enter Description"

          {...register("courseShortDesc", {
            required: "Course description is required",

            validate: {
              notBlank: (value) =>
                value.trim().length > 0 ||
                "Description cannot contain only spaces",

              minLength: (value) =>
                value.trim().length >= 10 ||
                "Description must contain at least 10 characters",

              maxLength: (value) =>
                value.trim().length <= 2000 ||
                "Description cannot exceed 2000 characters",
            },
          })}

          aria-invalid={!!errors.courseShortDesc}

          className={`form-style resize-x-none
            min-h-[130px] w-full ${errors.courseShortDesc
              ? "border border-pink-200"
              : ""
            }`}
        />

        {errors.courseShortDesc && (
          <span
            role="alert"
            className="ml-2 text-xs tracking-wide text-pink-200"
          >
            {errors.courseShortDesc.message}
          </span>
        )}

      </div>


      {/* Course Price */}

      <div className="flex flex-col space-y-2">

        <label
          className="text-sm text-richblack-5"
          htmlFor="coursePrice"
        >
          Course Price
          <sup className="text-pink-200">*</sup>
        </label>

        <div className="relative">

          <input
            id="coursePrice"
            type="text"
            inputMode="decimal"
            placeholder="Enter Course Price"

            {...register("coursePrice", {
              validate: validatePrice,
            })}

            aria-invalid={!!errors.coursePrice}

            className={`form-style w-full !pl-12 ${errors.coursePrice
                ? "border border-pink-200"
                : ""
              }`}
          />

          <HiOutlineCurrencyRupee
            className="absolute left-3 top-1/2
            inline-block -translate-y-1/2
            text-2xl text-richblack-400"
          />

        </div>

        {errors.coursePrice && (
          <span
            role="alert"
            className="ml-2 text-xs tracking-wide text-pink-200"
          >
            {errors.coursePrice.message}
          </span>
        )}

      </div>


      {/* Course Category */}

      <div className="flex flex-col space-y-2">

        <label
          className="text-sm text-richblack-5"
          htmlFor="courseCategoryId"
        >
          Course Category
          <sup className="text-pink-200">*</sup>
        </label>

        <select
          id="courseCategoryId"

          {...register("courseCategoryId", {
            required: "Please select a course category",

            validate: (value) =>
              courseCategories.some(
                (category) =>
                  String(category.categoryId) === String(value)
              ) || "Please select a valid course category",
          })}

          aria-invalid={!!errors.courseCategoryId}

          className={`form-style w-full ${errors.courseCategoryId
              ? "border border-pink-200"
              : ""
            }`}
        >

          <option value="" disabled>
            Choose a Category
          </option>

          {courseCategories.map((category) => (
            <option
              key={category.categoryId}
              value={category.categoryId}
            >
              {category.categoryName}
            </option>
          ))}

        </select>

        {errors.courseCategoryId && (
          <span
            role="alert"
            className="ml-2 text-xs tracking-wide text-pink-200"
          >
            {errors.courseCategoryId.message}
          </span>
        )}

        {!loading && courseCategories.length === 0 && (
          <span className="ml-2 text-xs text-pink-200">
            No course categories available
          </span>
        )}

      </div>


      {/* Course Thumbnail */}

      <Upload
        name="courseImage"
        label="Course Thumbnail"
        register={register}
        setValue={setValue}
        errors={errors}
        editData={editCourse ? course?.thumbnail : null}
      />


      {/* Course Benefits */}

      <div className="flex flex-col space-y-2">

        <label
          className="text-sm text-richblack-5"
          htmlFor="courseBenefits"
        >
          Benefits of the Course
          <sup className="text-pink-200">*</sup>
        </label>

        <textarea
          id="courseBenefits"
          placeholder="Enter benefits of the course"

          {...register("courseBenefits", {
            required: "Course benefits are required",

            validate: {
              notBlank: (value) =>
                value.trim().length > 0 ||
                "Course benefits cannot contain only spaces",

              minLength: (value) =>
                value.trim().length >= 10 ||
                "Course benefits must contain at least 10 characters",

              maxLength: (value) =>
                value.trim().length <= 255 ||
                "Course benefits cannot exceed 255 characters",
            },
          })}

          aria-invalid={!!errors.courseBenefits}

          className={`form-style resize-x-none
            min-h-[130px] w-full ${errors.courseBenefits
              ? "border border-pink-200"
              : ""
            }`}
        />

        {errors.courseBenefits && (
          <span
            role="alert"
            className="ml-2 text-xs tracking-wide text-pink-200"
          >
            {errors.courseBenefits.message}
          </span>
        )}

      </div>


      {/* Navigation Buttons */}

      <div className="flex justify-end gap-x-2">

        {editCourse && (

          <button
            type="button"
            onClick={() => dispatch(setStep(2))}
            disabled={loading}

            className="flex cursor-pointer items-center
            gap-x-2 rounded-md bg-richblack-300
            py-[8px] px-[20px] font-semibold
            text-richblack-900"
          >
            Continue Without Saving
          </button>

        )}

        <IconBtn
          disabled={loading}
          text={
            loading
              ? "Please wait..."
              : editCourse
                ? "Save Changes"
                : "Next"
          }
        >
          <MdNavigateNext />
        </IconBtn>

      </div>

    </form>
  )
}
