
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "../../../../../utils/toast"

import {
    editCourseDetails,
} from "../../../../../services/operations/courseDetailsAPI"

import {
    resetCourseState,
    setStep,
} from "../../../../../slices/courseSlice"

import {
    COURSE_STATUS,
} from "../../../../../utils/constants"

import IconBtn from "../../../../common/IconBtn"


export default function PublishCourse() {

    const dispatch = useDispatch()

    const navigate = useNavigate()

    const { token } = useSelector(
        (state) => state.auth
    )

    const { course } = useSelector(
        (state) => state.course
    )

    const [loading, setLoading] = useState(false)

    const {
        register,
        handleSubmit,
        watch,
    } = useForm({

        defaultValues: {

            public:
                course?.status === COURSE_STATUS.PUBLISHED,

        },

    })

    const isPublic = watch("public")


    // Navigate back to course builder

    const goBack = () => {

        if (loading) return

        dispatch(setStep(2))
    }


    // Navigate to instructor courses

    const goToCourses = () => {

        dispatch(resetCourseState())

        navigate("/dashboard/my-courses")
    }


    // Handle publishing or saving as draft

    const onSubmit = async (data) => {

        if (loading) return

        if (!course?.id) {

            toast.error("Course details not found")

            return
        }

        if (!token) {

            toast.error("Please login to continue")

            return
        }

        const courseStatus = data.public
            ? COURSE_STATUS.PUBLISHED
            : COURSE_STATUS.DRAFT


        // Validate course content before publishing

        if (data.public) {

            const sections =
                course.courseContent || []

            if (sections.length === 0) {

                toast.error(
                    "Please add at least one section"
                )

                return
            }

            const emptySection = sections.find(
                (section) =>
                    !section.subSections ||
                    section.subSections.length === 0
            )

            if (emptySection) {

                toast.error(
                    `Please add a lecture in ${emptySection.sectionName}`
                )

                return
            }

            const hasMissingVideo = sections.some(
                (section) =>
                    section.subSections.some(
                        (lecture) => !lecture.videoUrl
                    )
            )

            if (hasMissingVideo) {

                toast.error(
                    "Every lecture must contain a video"
                )

                return
            }
        }


        // No update required if course is already a draft

        if (
            courseStatus === COURSE_STATUS.DRAFT &&
            course.status === COURSE_STATUS.DRAFT
        ) {

            toast.success("Course saved as draft")

            goToCourses()

            return
        }


        // Prepare request

        const formData = new FormData()

        formData.append("id", course.id)

        formData.append("status", courseStatus)

        setLoading(true)

        try {

            const result = await editCourseDetails(
                formData,
                token
            )

            if (result) {

                goToCourses()

            }

        } catch (error) {

            const responseData =
                error?.response?.data

            const fieldErrors =
                responseData?.errors

            if (
                fieldErrors &&
                Object.keys(fieldErrors).length > 0
            ) {

                Object.values(fieldErrors).forEach(
                    (message) =>
                        toast.error(String(message))
                )

            } else {

                toast.error(
                    responseData?.message ||
                    error?.message ||
                    "Could not save course"
                )
            }

        } finally {

            setLoading(false)

        }
    }


    return (

        <div className="rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-6">

            <p className="text-2xl font-semibold text-richblack-5">

                Publish Settings

            </p>

            <form onSubmit={handleSubmit(onSubmit)}>


                {/* Publishing option */}

                <div className="my-6 mb-8">

                    <label
                        htmlFor="public"
                        className="inline-flex items-center text-lg"
                    >

                        <input
                            type="checkbox"
                            id="public"
                            disabled={loading}

                            {...register("public")}

                            className="border-gray-300 h-4 w-4 rounded bg-richblack-500 text-richblack-400 focus:ring-2 focus:ring-richblack-5"
                        />

                        <span className="ml-2 text-richblack-400">

                            Make this course public

                        </span>

                    </label>


                    <p className="mt-3 text-sm text-richblack-300">

                        {isPublic

                            ? "Your course will be visible in the student catalog."

                            : "Your course will remain a private draft."

                        }

                    </p>

                </div>


                {/* Navigation buttons */}

                <div className="ml-auto flex max-w-max items-center gap-x-4">

                    <button
                        disabled={loading}
                        type="button"
                        onClick={goBack}
                        className="flex cursor-pointer items-center gap-x-2 rounded-md bg-richblack-300 py-[8px] px-[20px] font-semibold text-richblack-900"
                    >

                        Back

                    </button>

                    <IconBtn
                        type="submit"
                        disabled={loading}
                        text={
                            loading

                                ? "Saving..."

                                : isPublic

                                ? "Publish Course"

                                : "Save as Draft"
                        }
                    />

                </div>

            </form>

        </div>
    )
}
