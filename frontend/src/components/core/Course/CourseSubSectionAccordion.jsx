
import React from "react"
import { useNavigate, useParams } from "react-router-dom"
import { HiOutlineVideoCamera, HiOutlineLockClosed } from "react-icons/hi"
import { useSelector } from "react-redux"
import { toast } from "../../../utils/toast"

function CourseSubSectionAccordion({ subSec, sectionId }) {

    const navigate = useNavigate()

    const { courseId } = useParams()

    const { token } = useSelector(
        (state) => state.auth
    )

    const subsectionId =
        subSec?.id ?? subSec?._id

    // Check whether lecture is a free preview
    const isFreePreview =
        subSec?.freePreview === true

    // Use access permission provided by backend
    const isAccessible =
        subSec?.accessible === true


    // ==========================================
    // HANDLE LECTURE CLICK
    // ==========================================

    const handleVideoClick = () => {

        // Prevent navigation for locked lectures
        if (!isAccessible) {

            toast.error(
                "Enroll in this course to watch this lecture"
            )

            return
        }

        // Validate navigation IDs
        if (
            !courseId ||
            !sectionId ||
            !subsectionId
        ) {

            toast.error("Lecture details not found")

            return
        }

        // Check authentication
        if (!token) {

            toast.error(
                "Please login to watch this lecture"
            )

            navigate("/login")

            return
        }

        // Navigate only when lecture is accessible
        const targetUrl =
            `/view-course/${courseId}/section/${sectionId}/sub-section/${subsectionId}`

        navigate(targetUrl)
    }


    // ==========================================
    // RENDER LECTURE
    // ==========================================

    return (

        <button

            type="button"

            onClick={handleVideoClick}

            aria-disabled={!isAccessible}

            className={`flex w-full items-center justify-between gap-3 rounded-md px-2 py-3 text-left transition-all duration-200

                ${
                    isAccessible

                        ? "cursor-pointer text-richblack-5 hover:bg-richblack-700"

                        : "cursor-not-allowed text-richblack-400"
                }
            `}
        >

            {/* Lecture Icon and Title */}

            <div className="flex min-w-0 items-center gap-3">

                {isAccessible ? (

                    <HiOutlineVideoCamera
                        className="shrink-0 text-xl"
                    />

                ) : (

                    <HiOutlineLockClosed
                        className="shrink-0 text-xl text-richblack-400"
                    />

                )}

                <p className="break-words text-sm sm:text-base">

                    {subSec?.title}

                </p>

            </div>


            {/* Lecture Access Status */}

            <div className="flex shrink-0 items-center gap-2">

                {isFreePreview && isAccessible ? (

                    <span className="rounded-md bg-caribbeangreen-800 px-2 py-1 text-xs font-medium text-caribbeangreen-100">

                        Free Preview

                    </span>

                ) : isAccessible ? (

                    <span className="text-xs font-medium text-yellow-50">

                        Watch

                    </span>

                ) : (

                    <span className="text-xs text-richblack-400">

                        Locked

                    </span>

                )}

            </div>

        </button>
    )
}

export default CourseSubSectionAccordion
