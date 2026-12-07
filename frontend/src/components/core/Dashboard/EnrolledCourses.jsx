
import { useEffect, useRef, useState } from "react"
import ProgressBar from "@ramonak/react-progress-bar"
import { toast } from "../../../utils/toast"

import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import {
    fetchEnrolledCourses,
} from "../../../services/operations/enrollmentAPI"

import {
    fetchCourseDetails,
} from "../../../services/operations/courseDetailsAPI"


export default function EnrolledCourses() {

    const { token } = useSelector(
        (state) => state.auth
    )

    const navigate = useNavigate()

    const [enrolledCourses, setEnrolledCourses] =
        useState([])

    const [loading, setLoading] =
        useState(true)

    const [error, setError] =
        useState("")

    const [openingCourseId, setOpeningCourseId] =
        useState(null)

    const [retryCount, setRetryCount] =
        useState(0)

    const openingLock = useRef(false)


    // =====================================================
    // FETCH ENROLLED COURSES
    // =====================================================

    useEffect(() => {

        if (!token) {

            navigate("/login", {
                replace: true,
            })

            return
        }

        let active = true

        const loadCourses = async () => {

            setLoading(true)

            setError("")

            try {

                const courses =
                    await fetchEnrolledCourses(token)

                if (active) {

                    setEnrolledCourses(courses)
                }

            } catch (error) {

                if (active) {

                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        "Could not fetch enrolled courses"
                    )
                }

            } finally {

                if (active) {

                    setLoading(false)
                }
            }
        }

        loadCourses()

        return () => {

            active = false
        }

    }, [
        token,
        navigate,
        retryCount,
    ])


    // =====================================================
    // OPEN ENROLLED COURSE
    // =====================================================

    const handleContinueLearning = async (courseId) => {

        if (openingLock.current) return

        openingLock.current = true

        setOpeningCourseId(courseId)

        try {

            // Enrolled courses API does not contain
            // the complete lecture structure.

            const response =
                await fetchCourseDetails(
                    courseId,
                    token
                )

            if (!response?.courseDetails) {

                throw new Error(
                    response?.message ||
                    "Could not fetch course details"
                )
            }

            const sections =
                response.courseDetails.courseContent ?? []

            // Find first accessible lecture

            for (const section of sections) {

                const lectures =
                    section.subSections ??
                    section.subSection ??
                    []

                const lecture = lectures.find(
                    (item) => item.accessible === true
                )

                const sectionId =
                    section.id ?? section._id

                const lectureId =
                    lecture?.id ?? lecture?._id

                if (sectionId && lectureId) {

                    navigate(
                        `/view-course/${courseId}/section/${sectionId}/sub-section/${lectureId}`
                    )

                    return
                }
            }

            toast.error(
                "No accessible lectures available yet"
            )

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Could not open course"
            )

        } finally {

            openingLock.current = false

            setOpeningCourseId(null)
        }
    }


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (loading) {

        return (

            <div className="grid min-h-[60vh] place-items-center">

                <div className="spinner"></div>

            </div>
        )
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (error) {

        return (

            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center text-richblack-5">

                <p>{error}</p>

                <button

                    className="yellowButton"

                    onClick={() =>
                        setRetryCount(
                            (previous) => previous + 1
                        )
                    }
                >

                    Retry

                </button>

            </div>
        )
    }


    // =====================================================
    // RENDER ENROLLED COURSES
    // =====================================================

    return (

        <div className="w-full min-w-0 text-richblack-5">

            <h1 className="mb-8 text-2xl font-medium sm:text-3xl">

                Enrolled Courses

            </h1>


            {enrolledCourses.length === 0 ? (

                <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 rounded-lg border border-richblack-700 p-5 text-center">

                    <h2 className="text-xl font-semibold">

                        No enrolled courses

                    </h2>

                    <p className="text-sm text-richblack-300">

                        You have not enrolled in any course yet.

                    </p>

                    <button

                        className="yellowButton"

                        onClick={() => navigate("/")}
                    >

                        Explore Courses

                    </button>

                </div>

            ) : (

                <div className="flex flex-col gap-4">

                    {enrolledCourses.map((course) => {

                        const courseId = course.id

                        const progress = Math.min(
                            100,
                            Math.max(
                                0,
                                Number(
                                    course.progressPercentage
                                ) || 0
                            )
                        )

                        return (

                            <div

                                key={courseId}

                                className="flex flex-col gap-5 rounded-lg border border-richblack-700 bg-richblack-800 p-4 xl:flex-row xl:items-center"
                            >

                                {/* COURSE INFORMATION */}

                                <div className="flex min-w-0 flex-1 items-start gap-4">

                                    <img

                                        src={course.thumbnail}

                                        alt={course.courseName}

                                        className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-32"
                                    />

                                    <div className="flex min-w-0 flex-col gap-2">

                                        <h2 className="break-words font-semibold">

                                            {course.courseName}

                                        </h2>

                                        <p className="line-clamp-2 break-words text-xs text-richblack-300 sm:text-sm">

                                            {course.courseDescription}

                                        </p>

                                        <p className="text-xs text-richblack-400">

                                            {course.instructorName}

                                        </p>

                                    </div>

                                </div>


                                {/* COURSE PROGRESS */}

                                <div className="flex w-full flex-col gap-2 xl:w-[200px]">

                                    <div className="flex justify-between gap-2 text-sm">

                                        <span>Progress</span>

                                        <span>

                                            {progress}%

                                        </span>

                                    </div>

                                    <ProgressBar

                                        completed={progress}

                                        height="8px"

                                        isLabelVisible={false}

                                        bgColor="#06D6A0"

                                        baseBgColor="#424854"
                                    />

                                    <p className="text-xs text-richblack-300">

                                        {course.completedLectures ?? 0}

                                        {" / "}

                                        {course.totalLectures ?? 0}

                                        {" lectures completed"}

                                    </p>

                                    {course.courseCompleted && (

                                        <p className="text-xs font-medium text-caribbeangreen-100">

                                            Course Completed

                                        </p>

                                    )}

                                </div>


                                {/* CONTINUE LEARNING */}

                                <button

                                    type="button"

                                    disabled={
                                        openingCourseId !== null
                                    }

                                    onClick={() =>
                                        handleContinueLearning(
                                            courseId
                                        )
                                    }

                                    className="yellowButton whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
                                >

                                    {openingCourseId === courseId

                                        ? "Opening..."

                                        : course.courseCompleted

                                            ? "Revisit Course"

                                            : "Continue Learning"
                                    }

                                </button>

                            </div>
                        )
                    })}

                </div>

            )}

        </div>
    )
}
