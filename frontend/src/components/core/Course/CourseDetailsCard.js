
import React from "react"
import copy from "copy-to-clipboard"
import { toast } from "../../../utils/toast"

import { BsFillCaretRightFill } from "react-icons/bs"
import { FaShareSquare } from "react-icons/fa"
import { HiCheckCircle } from "react-icons/hi"


function CourseDetailsCard({

    course,

    isFreeCourse,

    isValidPrice,

    isEnrolled,

    buttonText,

    actionDisabled,

    showAddToCart,

    handleCourseAction,

    handleAddToCart,

    enrollmentError,

    onRetry,

}) {

    // Share course URL

    const handleShare = () => {

        const copied = copy(window.location.href)

        if (copied) {

            toast.success(
                "Link copied to clipboard"
            )

        } else {

            toast.error(
                "Could not copy course link"
            )
        }
    }


    return (

        <div className="flex w-full min-w-0 flex-col gap-4 rounded-lg bg-richblack-700 p-4 text-richblack-5">

            {/* COURSE THUMBNAIL */}

            <img

                src={course?.thumbnail}

                alt={course?.courseName}

                className="aspect-video w-full rounded-xl object-cover"
            />


            <div className="flex flex-col gap-4 px-2 sm:px-4">

                {/* COURSE PRICE */}

                <div className="text-3xl font-semibold">

                    {isFreeCourse

                        ? "Free"

                        : isValidPrice

                            ? `₹${course.price}`

                            : "Price unavailable"
                    }

                </div>


                {/* ENROLLMENT STATUS */}

                {isEnrolled && (

                    <div className="flex items-center gap-2 rounded-md bg-richblack-800 p-3 text-caribbeangreen-100">

                        <HiCheckCircle className="shrink-0 text-xl" />

                        <span className="text-sm">

                            You are enrolled in this course

                        </span>

                    </div>

                )}


                {/* ENROLLMENT CHECK ERROR */}

                {enrollmentError && (

                    <div className="flex flex-col gap-2">

                        <p className="text-sm text-pink-200">

                            {enrollmentError}

                        </p>

                        <button

                            type="button"

                            onClick={onRetry}

                            className="blackButton"
                        >

                            Retry enrollment check

                        </button>

                    </div>

                )}


                {/* COURSE ACTION BUTTONS */}

                <div className="flex flex-col gap-4">

                    <button

                        type="button"

                        className="yellowButton w-full disabled:cursor-not-allowed disabled:opacity-50"

                        disabled={actionDisabled}

                        onClick={handleCourseAction}
                    >

                        {buttonText}

                    </button>


                    {/* Only paid, non-enrolled courses */}

                    {showAddToCart && (

                        <button

                            type="button"

                            onClick={handleAddToCart}

                            className="blackButton w-full"
                        >

                            Add to Cart

                        </button>

                    )}

                </div>


                {/* COURSE INFORMATION */}

                {!isEnrolled && isFreeCourse && (

                    <p className="text-center text-sm text-caribbeangreen-100">

                        No payment required

                    </p>

                )}

                {!isEnrolled && !isFreeCourse && isValidPrice && (

                    <p className="text-center text-sm text-richblack-25">

                        Paid course

                    </p>

                )}


                {/* COURSE INCLUDES */}

                <div>

                    <p className="my-2 text-xl font-semibold">

                        This Course Includes:

                    </p>

                    <div className="flex flex-col gap-3 text-sm text-caribbeangreen-100">

                        <p className="flex items-center gap-2">

                            <BsFillCaretRightFill />

                            Online video lectures

                        </p>

                        <p className="flex items-center gap-2">

                            <BsFillCaretRightFill />

                            Course progress tracking

                        </p>

                        {course?.instructions?.map(
                            (item, index) => (

                                <p

                                    className="flex gap-2"

                                    key={index}
                                >

                                    <BsFillCaretRightFill className="shrink-0" />

                                    <span>{item}</span>

                                </p>

                            )
                        )}

                    </div>

                </div>


                {/* SHARE COURSE */}

                <button

                    type="button"

                    className="mx-auto flex items-center gap-2 py-4 text-yellow-100"

                    onClick={handleShare}
                >

                    <FaShareSquare size={15} />

                    Share

                </button>

            </div>

        </div>
    )
}

export default CourseDetailsCard
