
import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import ReactPlayer from "react-player"
import { toast } from "react-hot-toast"

import {
    markLectureAsComplete,
} from "../../../services/operations/courseDetailsAPI"

import { apiConnector } from "../../../services/apiconnector"
import { courseEndpoints } from "../../../services/apis"

import {
    updateCompletedLectures,
} from "../../../slices/viewCourseSlice"

import IconBtn from "../../common/IconBtn"


// Support both MongoDB and Spring Boot IDs
const getId = (item) =>
    String(item?.id ?? item?._id ?? "")


// Support both subsection property names
const getSubsections = (section) =>
    section?.subSections ?? section?.subSection ?? []


const VideoDetails = () => {

    const {
        courseId,
        sectionId,
        subSectionId,
    } = useParams()

    const navigate = useNavigate()

    const dispatch = useDispatch()

    const playerRef = useRef(null)

    const { token } = useSelector(
        (state) => state.auth
    )

    const {
        courseSectionData = [],
        completedLectures = [],
    } = useSelector(
        (state) => state.viewCourse
    )

    const [playback, setPlayback] = useState(null)

    const [videoLoading, setVideoLoading] =
        useState(true)

    const [videoError, setVideoError] =
        useState("")

    const [videoEnded, setVideoEnded] =
        useState(false)

    const [loading, setLoading] =
        useState(false)

    const [retryCount, setRetryCount] =
        useState(0)


    // =====================================================
    // 1. GET ALL LECTURES
    // =====================================================

    const allLectures = courseSectionData.flatMap(
        (section) =>

            getSubsections(section).map(
                (subsection) => ({

                    sectionId: getId(section),

                    subSectionId: getId(subsection),

                    subsection,
                })
            )
    )


    // =====================================================
    // 2. FIND CURRENT LECTURE
    // =====================================================

    const currentLectureIndex =
        allLectures.findIndex(

            (lecture) =>

                lecture.sectionId === String(sectionId) &&

                lecture.subSectionId === String(subSectionId)
        )

    const videoData =
        currentLectureIndex !== -1
            ? allLectures[currentLectureIndex].subsection
            : null

    const isFirstVideo =
        currentLectureIndex <= 0

    const isLastVideo =
        currentLectureIndex === -1 ||
        currentLectureIndex === allLectures.length - 1

    const isCompleted =
        completedLectures.some(
            (id) => String(id) === String(subSectionId)
        )

    const videoUrl =
        playback?.lectureId === String(subSectionId)
            ? playback.url
            : ""


    // =====================================================
    // 3. FETCH AUTHORIZED VIDEO PLAYBACK URL
    // =====================================================

    useEffect(() => {

        let active = true

        const fetchVideoUrl = async () => {

            setPlayback(null)

            setVideoError("")

            setVideoEnded(false)

            setVideoLoading(true)

            if (!subSectionId) {

                setVideoError("Lecture ID not found")

                setVideoLoading(false)

                return
            }

            try {

                const response = await apiConnector(

                    "GET",

                    `${courseEndpoints.LECTURE_PLAYBACK_API}/${subSectionId}/playback`,

                    null,

                    token
                        ? {
                            Authorization: `Bearer ${token}`,
                        }
                        : {}
                )

                if (
                    response.status !== 200 ||
                    !response.data?.videoUrl
                ) {

                    throw new Error(
                        "Video playback URL not available"
                    )
                }

                if (active) {

                    setPlayback({
                        lectureId: String(subSectionId),
                        url: response.data.videoUrl,
                    })
                }

            } catch (error) {

                if (!active) return

                const status = error.response?.status

                let message =
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to load lecture"

                if (status === 401) {

                    message =
                        "Please login again to watch this lecture."

                } else if (status === 403) {

                    message =
                        "You do not have access to this lecture."

                } else if (status === 404) {

                    message =
                        "Lecture video was not found."
                }

                setVideoError(message)

                console.error(
                    "LECTURE PLAYBACK ERROR:",
                    status,
                    message
                )

            } finally {

                if (active) {

                    setVideoLoading(false)
                }
            }
        }

        fetchVideoUrl()

        // Ignore outdated responses when switching lectures
        return () => {

            active = false
        }

    }, [
        subSectionId,
        token,
        retryCount,
    ])


    // =====================================================
    // 4. NAVIGATE TO NEXT LECTURE
    // =====================================================

    const goToNextVideo = () => {

        if (
            currentLectureIndex === -1 ||
            isLastVideo
        ) {
            return
        }

        const nextLecture =
            allLectures[currentLectureIndex + 1]

        navigate(

            `/view-course/${courseId}/section/${nextLecture.sectionId}/sub-section/${nextLecture.subSectionId}`
        )
    }


    // =====================================================
    // 5. NAVIGATE TO PREVIOUS LECTURE
    // =====================================================

    const goToPrevVideo = () => {

        if (isFirstVideo) return

        const previousLecture =
            allLectures[currentLectureIndex - 1]

        navigate(

            `/view-course/${courseId}/section/${previousLecture.sectionId}/sub-section/${previousLecture.subSectionId}`
        )
    }


    // =====================================================
    // 6. MARK LECTURE AS COMPLETED
    // =====================================================

    const handleLectureCompletion = async () => {

        if (
            loading ||
            !subSectionId ||
            isCompleted
        ) {
            return
        }

        const completedLectureId = subSectionId

        try {

            setLoading(true)

            const result =
                await markLectureAsComplete(

                    {
                        courseId,

                        subsectionId: completedLectureId,
                    },

                    token
                )

            if (result) {

                dispatch(
                    updateCompletedLectures(
                        completedLectureId
                    )
                )
            }

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Could not mark lecture as completed"
            )

        } finally {

            setLoading(false)
        }
    }


    // =====================================================
    // 7. REWATCH LECTURE
    // =====================================================

    const handleRewatch = () => {

        if (playerRef.current) {

            playerRef.current.currentTime = 0

            playerRef.current.play()?.catch(() => {})
        }

        setVideoEnded(false)
    }


    // =====================================================
    // 8. HANDLE VIDEO PLAYER ERROR
    // =====================================================

    const handleVideoError = () => {

        setVideoError(
            "Video could not be played. Please retry to refresh the playback URL."
        )

        setPlayback(null)
    }


    // =====================================================
    // 9. RENDER COMPONENT
    // =====================================================

    return (

        <div className="flex w-full min-w-0 flex-col gap-5 text-white">

            {/* Video Loading */}

            {videoLoading ? (

                <div className="flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-lg bg-richblack-800">

                    <div className="spinner"></div>

                    <p className="text-sm text-richblack-200">

                        Loading lecture video...

                    </p>

                </div>

            ) : videoError ? (

                /* Video Error */

                <div className="flex aspect-video min-h-[220px] w-full flex-col items-center justify-center gap-4 rounded-lg border border-richblack-600 bg-richblack-800 p-5 text-center">

                    <p className="text-xl font-semibold text-pink-200">

                        Unable to play lecture

                    </p>

                    <p className="max-w-md text-sm text-richblack-200">

                        {videoError}

                    </p>

                    <button

                        type="button"

                        onClick={() =>
                            setRetryCount(
                                (previous) => previous + 1
                            )
                        }

                        className="yellowButton"
                    >

                        Retry

                    </button>

                </div>

            ) : videoUrl ? (

                /* Actual Video Player */

                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">

                    <ReactPlayer

                        key={subSectionId}

                        ref={playerRef}

                        src={videoUrl}

                        controls

                        width="100%"

                        height="100%"

                        onEnded={() =>
                            setVideoEnded(true)
                        }

                        onError={handleVideoError}

                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                        }}
                    />


                    {/* Video Completion Overlay */}

                    {videoEnded && (

                        <div

                            className="absolute inset-0 z-[100] flex flex-col items-center justify-center gap-3 overflow-auto bg-black/80 p-3 sm:gap-5"

                        >

                            {!isCompleted && (

                                <IconBtn

                                    disabled={loading}

                                    onclick={handleLectureCompletion}

                                    text={
                                        loading
                                            ? "Saving..."
                                            : "Mark As Completed"
                                    }
                                />

                            )}

                            {isCompleted && (

                                <p className="text-sm font-semibold text-caribbeangreen-100">

                                    Lecture Completed

                                </p>

                            )}

                            <IconBtn

                                disabled={loading}

                                onclick={handleRewatch}

                                text="Rewatch"
                            />

                            <div className="flex flex-wrap justify-center gap-3">

                                {!isFirstVideo && (

                                    <button

                                        type="button"

                                        onClick={goToPrevVideo}

                                        className="blackButton"
                                    >

                                        Previous

                                    </button>

                                )}

                                {!isLastVideo && (

                                    <button

                                        type="button"

                                        onClick={goToNextVideo}

                                        className="blackButton"
                                    >

                                        Next

                                    </button>

                                )}

                            </div>

                        </div>

                    )}

                </div>

            ) : (

                <div className="flex min-h-[220px] items-center justify-center rounded-lg bg-richblack-800">

                    <p>Video is unavailable.</p>

                </div>

            )}


            {/* Lecture Information */}

            <div className="flex flex-col gap-3">

                <div className="flex flex-wrap items-center gap-3">

                    <h1 className="text-xl font-semibold sm:text-3xl">

                        {videoData?.title || "Lecture"}

                    </h1>

                    {videoData?.freePreview && (

                        <span className="rounded-md bg-caribbeangreen-800 px-3 py-1 text-xs font-semibold text-caribbeangreen-100">

                            Free Preview

                        </span>

                    )}

                    {isCompleted && (

                        <span className="text-xs font-semibold text-caribbeangreen-100">

                            Completed

                        </span>

                    )}

                </div>

                <p className="break-words text-sm leading-relaxed text-richblack-200 sm:text-base">

                    {videoData?.description}

                </p>

            </div>


            {/* Lecture Navigation */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-richblack-700 py-5">

                <button

                    type="button"

                    disabled={isFirstVideo || loading}

                    onClick={goToPrevVideo}

                    className="blackButton disabled:cursor-not-allowed disabled:opacity-40"
                >

                    Previous Lecture

                </button>

                <button

                    type="button"

                    disabled={isLastVideo || loading}

                    onClick={goToNextVideo}

                    className="yellowButton disabled:cursor-not-allowed disabled:opacity-40"
                >

                    Next Lecture

                </button>

            </div>

        </div>
    )
}

export default VideoDetails
