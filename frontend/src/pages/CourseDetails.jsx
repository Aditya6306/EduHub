
import React, { useEffect, useRef, useState } from "react"
import { BiInfoCircle } from "react-icons/bi"
import { HiOutlineGlobeAlt } from "react-icons/hi"
import ReactMarkdown from "react-markdown"
import { toast } from "react-hot-toast"

import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"

import ConfirmationModal from "../components/common/ConfirmationModal"
import Footer from "../components/common/Footer"
import RatingStars from "../components/common/RatingStars"

import CourseAccordionBar from "../components/core/Course/CourseAccordionBar"
import CourseDetailsCard from "../components/core/Course/CourseDetailsCard"

import { formatDate } from "../services/formatDate"

import {
    fetchCourseDetails,
} from "../services/operations/courseDetailsAPI"

import {
    buyCourse,
} from "../services/operations/studentFeaturesAPI"

import {
    enrollFreeCourse,
    checkCourseEnrollment,
} from "../services/operations/enrollmentAPI"

import { addToCart } from "../slices/cartSlice"
import { ACCOUNT_TYPE } from "../utils/constants"


function CourseDetails() {

    const { user } = useSelector(
        (state) => state.profile
    )

    const { token } = useSelector(
        (state) => state.auth
    )

    const { paymentLoading } = useSelector(
        (state) => state.course
    )

    const dispatch = useDispatch()

    const navigate = useNavigate()

    const { courseId } = useParams()

    const [response, setResponse] = useState(null)

    const [loading, setLoading] = useState(true)

    const [error, setError] = useState("")

    const [enrollmentError, setEnrollmentError] =
        useState("")

    const [isEnrolled, setIsEnrolled] =
        useState(null)

    const [enrolling, setEnrolling] =
        useState(false)

    const [isActive, setIsActive] =
        useState([])

    const [confirmationModal, setConfirmationModal] =
        useState(null)

    const [retryCount, setRetryCount] =
        useState(0)

    const actionLock = useRef(false)

    const isStudent =
        user?.role === ACCOUNT_TYPE.STUDENT


    // =====================================================
    // FETCH COURSE DETAILS AND ENROLLMENT STATUS
    // =====================================================

    useEffect(() => {

        if (!token) {

            navigate("/login", {
                replace: true,
            })

            return
        }

        let active = true

        const loadCourse = async () => {

            setLoading(true)
            setError("")
            setEnrollmentError("")
            setResponse(null)
            setIsEnrolled(null)
            setIsActive([])

            try {

                const result =
                    await fetchCourseDetails(
                        courseId,
                        token
                    )

                if (!result?.courseDetails) {

                    throw new Error(
                        result?.message ||
                        "Course details not found"
                    )
                }

                if (!active) return

                setResponse(result)

                if (isStudent) {

                    try {

                        const enrolled =
                            await checkCourseEnrollment(
                                courseId,
                                token
                            )

                        if (active) {

                            setIsEnrolled(enrolled)
                        }

                    } catch (error) {

                        if (active) {

                            setEnrollmentError(
                                error.response?.data?.message ||
                                "Could not check enrollment status"
                            )
                        }
                    }

                } else {

                    setIsEnrolled(false)
                }

            } catch (error) {

                if (active) {

                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        "Could not load course"
                    )
                }

            } finally {

                if (active) {

                    setLoading(false)
                }
            }
        }

        loadCourse()

        return () => {

            active = false
        }

    }, [
        courseId,
        token,
        isStudent,
        navigate,
        retryCount,
    ])


    // =====================================================
    // COURSE INFORMATION
    // =====================================================

    const course = response?.courseDetails

    const courseContent = course?.courseContent ?? []

    const instructor = course?.instructor

    const isValidPrice =
        course?.price !== null &&
        course?.price !== undefined &&
        String(course.price).trim() !== "" &&
        Number.isFinite(Number(course.price)) &&
        Number(course.price) >= 0

    const isFreeCourse =
        isValidPrice &&
        Number(course.price) === 0

    const totalNoOfLectures =
        courseContent.reduce(
            (total, section) =>
                total +
                (
                    section.subSections ??
                    section.subSection ??
                    []
                ).length,
            0
        )

    const buttonText =
        enrolling
            ? "Please wait..."
            : isEnrolled === true
                ? "Continue Learning"
                : isFreeCourse
                    ? "Enroll Now"
                    : "Buy Now"

    const actionDisabled =
        enrolling ||
        paymentLoading ||
        !isValidPrice ||
        (isStudent && isEnrolled === null)

    const showAddToCart =
        isStudent &&
        isValidPrice &&
        !isFreeCourse &&
        isEnrolled === false


    // =====================================================
    // OPEN COURSE ACCORDION
    // =====================================================

    const handleActive = (id) => {

        setIsActive((previous) =>

            previous.includes(id)

                ? previous.filter(
                    (item) => item !== id
                )

                : [...previous, id]
        )
    }


    // =====================================================
    // CONTINUE LEARNING
    // =====================================================

    const handleContinueLearning = () => {

        // Find first accessible lecture

        for (const section of courseContent) {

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
    }


    // =====================================================
    // HANDLE ENROLLMENT OR PURCHASE
    // =====================================================

    const handleCourseAction = async () => {

        if (actionLock.current) return

        if (!token) {

            setConfirmationModal({

                text1: "You are not logged in!",

                text2: "Please login to continue.",

                btn1Text: "Login",

                btn2Text: "Cancel",

                btn1Handler: () => navigate("/login"),

                btn2Handler: () =>
                    setConfirmationModal(null),
            })

            return
        }

        if (!isStudent) {

            toast.error(
                "Only students can enroll in courses"
            )

            return
        }

        if (isEnrolled === true) {

            handleContinueLearning()

            return
        }

        if (actionDisabled) return

        actionLock.current = true

        setEnrolling(true)

        try {

            // FREE COURSE
            if (isFreeCourse) {

                const result =
                    await enrollFreeCourse(
                        courseId,
                        token
                    )

                setIsEnrolled(true)

                toast.success(
                    result.message ||
                    "Successfully enrolled in course"
                )

                // Refresh course details so that
                // locked lectures become accessible

                try {

                    const updatedCourse =
                        await fetchCourseDetails(
                            courseId,
                            token
                        )

                    if (!updatedCourse?.courseDetails) {

                        throw new Error(
                            "Could not refresh course details"
                        )
                    }

                    setResponse(updatedCourse)

                } catch (error) {

                    // Enrollment succeeded, but refresh failed
                    toast.error(
                        "Enrollment successful. Refreshing course access..."
                    )

                    setRetryCount(
                        (previous) => previous + 1
                    )
                }

                return
            }

            // PAID COURSE
            await buyCourse(
                token,
                [courseId],
                user,
                navigate,
                dispatch
            )

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Could not enroll in course"
            )

        } finally {

            actionLock.current = false

            setEnrolling(false)
        }
    }


    // =====================================================
    // ADD TO CART
    // =====================================================

    const handleAddToCart = () => {

        if (!showAddToCart) return

        dispatch(addToCart(course))
    }


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (loading || paymentLoading) {

        return (

            <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">

                <div className="spinner"></div>

            </div>
        )
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (error || !course) {

        return (

            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 p-5 text-center text-richblack-5">

                <p className="text-xl">

                    {error || "Course not found"}

                </p>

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
    // RENDER COURSE DETAILS
    // =====================================================

    return (

        <>

            <div className="w-full bg-richblack-800">

                <div className="mx-auto grid w-11/12 max-w-[1260px] grid-cols-1 gap-8 py-10 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">

                    {/* COURSE INFORMATION */}

                    <div className="flex min-w-0 flex-col gap-5 text-richblack-5">

                        {/* Mobile Thumbnail */}

                        <img

                            src={course.thumbnail}

                            alt={course.courseName}

                            className="aspect-video w-full rounded-lg object-cover lg:hidden"
                        />

                        <h1 className="break-words text-3xl font-bold sm:text-4xl">

                            {course.courseName}

                        </h1>

                        <p className="break-words text-richblack-200">

                            {course.courseDescription}

                        </p>

                        {/* Rating */}

                        <div className="flex flex-wrap items-center gap-2">

                            <span className="text-yellow-25">

                                {course.averageRating ?? 0}

                            </span>

                            <RatingStars

                                Review_Count={
                                    course.averageRating ?? 0
                                }

                                Star_Size={24}
                            />

                            <span>

                                ({course.reviewCount ?? 0} reviews)

                            </span>

                            <span>

                                {course.studentsEnrolledCount ?? 0} students enrolled

                            </span>

                        </div>

                        {/* Instructor */}

                        <p>

                            Created By{" "}

                            {instructor?.firstName}{" "}

                            {instructor?.lastName}

                        </p>

                        <div className="flex flex-wrap gap-5">

                            {course.createdAt && (

                                <p className="flex items-center gap-2">

                                    <BiInfoCircle />

                                    Created at{" "}

                                    {formatDate(course.createdAt)}

                                </p>

                            )}

                            <p className="flex items-center gap-2">

                                <HiOutlineGlobeAlt />

                                English

                            </p>

                        </div>


                        {/* MOBILE COURSE ACTIONS */}

                        <div className="flex w-full flex-col gap-4 border-y border-richblack-500 py-5 lg:hidden">

                            <p className="text-3xl font-semibold">

                                {isFreeCourse

                                    ? "Free"

                                    : isValidPrice

                                        ? `₹${course.price}`

                                        : "Price unavailable"
                                }

                            </p>

                            {isEnrolled === true && (

                                <p className="text-sm text-caribbeangreen-100">

                                    You are enrolled in this course

                                </p>

                            )}

                            {enrollmentError && (

                                <div className="flex flex-col gap-2">

                                    <p className="text-sm text-pink-200">

                                        {enrollmentError}

                                    </p>

                                    <button

                                        className="blackButton"

                                        onClick={() =>
                                            setRetryCount(
                                                (previous) =>
                                                    previous + 1
                                            )
                                        }
                                    >

                                        Retry enrollment check

                                    </button>

                                </div>

                            )}

                            <button

                                type="button"

                                disabled={
                                    actionDisabled || !isStudent
                                }

                                className="yellowButton disabled:cursor-not-allowed disabled:opacity-50"

                                onClick={handleCourseAction}
                            >

                                {buttonText}

                            </button>

                            {showAddToCart && (

                                <button

                                    type="button"

                                    className="blackButton"

                                    disabled={enrolling}

                                    onClick={handleAddToCart}
                                >

                                    Add to Cart

                                </button>

                            )}

                        </div>

                    </div>


                    {/* DESKTOP COURSE CARD */}

                    <div className="hidden min-w-0 lg:block">

                        <CourseDetailsCard

                            course={course}

                            isFreeCourse={isFreeCourse}

                            isValidPrice={isValidPrice}

                            isEnrolled={isEnrolled === true}

                            buttonText={buttonText}

                            actionDisabled={
                                actionDisabled || !isStudent
                            }

                            showAddToCart={showAddToCart}

                            handleCourseAction={
                                handleCourseAction
                            }

                            handleAddToCart={
                                handleAddToCart
                            }

                            enrollmentError={
                                enrollmentError
                            }

                            onRetry={() =>
                                setRetryCount(
                                    (previous) => previous + 1
                                )
                            }
                        />

                    </div>

                </div>

            </div>


            {/* COURSE CONTENT */}

            <div className="mx-auto w-11/12 max-w-[1260px] py-8 text-richblack-5">

                <div className="w-full min-w-0 lg:max-w-[810px]">

                    {/* Course Benefits */}

                    <div className="mb-8 break-words border border-richblack-600 p-4 sm:p-8">

                        <h2 className="text-2xl font-semibold sm:text-3xl">

                            What you'll learn

                        </h2>

                        <div className="mt-5">

                            <ReactMarkdown>

                                {course.whatYouWillLearn || ""}

                            </ReactMarkdown>

                        </div>

                    </div>


                    {/* Course Lectures */}

                    <div className="flex flex-col gap-4">

                        <h2 className="text-2xl font-semibold">

                            Course Content

                        </h2>

                        <div className="flex flex-wrap justify-between gap-3">

                            <div className="flex flex-wrap gap-3">

                                <span>

                                    {courseContent.length} section(s)

                                </span>

                                <span>

                                    {totalNoOfLectures} lecture(s)

                                </span>

                                {response?.totalDuration != null && (

                                    <span>

                                        {response.totalDuration} total length

                                    </span>

                                )}

                            </div>

                            <button

                                className="text-yellow-25"

                                onClick={() => setIsActive([])}
                            >

                                Collapse all sections

                            </button>

                        </div>


                        {/* Sections */}

                        <div className="py-4">

                            {courseContent.map((section) => (

                                <CourseAccordionBar

                                    key={
                                        section.id ?? section._id
                                    }

                                    course={section}

                                    isActive={isActive}

                                    handleActive={handleActive}
                                />

                            ))}

                        </div>

                    </div>


                    {/* Instructor Details */}

                    <div className="mb-12 py-4">

                        <h2 className="text-2xl font-semibold">

                            Author

                        </h2>

                        <div className="flex items-center gap-4 py-4">

                            <img

                                src={
                                    instructor?.image ||
                                    `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
                                        `${instructor?.firstName || ""} ${instructor?.lastName || ""}`
                                    )}`
                                }

                                alt="Instructor"

                                className="h-14 w-14 rounded-full object-cover"
                            />

                            <p className="text-lg">

                                {instructor?.firstName}{" "}

                                {instructor?.lastName}

                            </p>

                        </div>

                        <p className="break-words text-richblack-200">

                            {instructor?.about}

                        </p>

                    </div>

                </div>

            </div>

            <Footer />

            {confirmationModal && (

                <ConfirmationModal
                    modalData={confirmationModal}
                />

            )}

        </>
    )
}

export default CourseDetails
