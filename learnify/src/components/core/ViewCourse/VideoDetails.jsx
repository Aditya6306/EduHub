
import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import ReactPlayer from "react-player"

import { markLectureAsComplete } from "../../../services/operations/courseDetailsAPI"
import { updateCompletedLectures } from "../../../slices/viewCourseSlice"
import IconBtn from "../../common/IconBtn"

// Supports both MongoDB _id and backend id
const getId = (item) => String(item?._id ?? item?.id ?? "")

// Supports both subsection property names
const getSubsections = (section) =>
  section?.subSection ?? section?.subSections ?? []

const VideoDetails = () => {

//   console.log("STEP 1: VideoDetails rendered");

// console.log("Route params:", {
//   courseId,
//   sectionId,
//   subSectionId,
// });
  const { courseId, sectionId, subSectionId } = useParams()

  const navigate = useNavigate()
  const playerRef = useRef(null)
  const dispatch = useDispatch()

  const { token } = useSelector((state) => state.auth)

  const {
    courseSectionData = [],
    courseEntireData,
    completedLectures = [],
  } = useSelector((state) => state.viewCourse)

  const [videoData, setVideoData] = useState(null)
  const [previewSource, setPreviewSource] = useState("")
  const [videoEnded, setVideoEnded] = useState(false)
  const [loading, setLoading] = useState(false)

  // Create a flat list of all lectures for previous/next navigation
  const allLectures = courseSectionData.flatMap((section) =>
    getSubsections(section).map((subsection) => ({
      sectionId: getId(section),
      subSectionId: getId(subsection),
      subsection,
    }))
  )

  const currentLectureIndex = allLectures.findIndex(
    (lecture) =>
      lecture.sectionId === String(sectionId) &&
      lecture.subSectionId === String(subSectionId)
  )

  const isFirstVideo = currentLectureIndex === 0
  const isLastVideo =
    currentLectureIndex !== -1 &&
    currentLectureIndex === allLectures.length - 1

  // Find selected video whenever route or Redux data changes
  useEffect(() => {
    if (!courseSectionData.length) return

    if (!courseId || !sectionId || !subSectionId) {
      navigate("/dashboard/enrolled-courses")
      return
    }

    const selectedSection = courseSectionData.find(
      (section) => getId(section) === String(sectionId)
    )

    if (!selectedSection) {
      console.error("Section not found:", sectionId)
      console.log("Available sections:", courseSectionData)
      setVideoData(null)
      return
    }

    const selectedSubsection = getSubsections(selectedSection).find(
      (subsection) => getId(subsection) === String(subSectionId)
    )

    if (!selectedSubsection) {
      console.error("Subsection not found:", subSectionId)
      console.log("Available subsections:", getSubsections(selectedSection))
      setVideoData(null)
      return
    }

    console.log("Selected section:", selectedSection)
    console.log("Selected subsection:", selectedSubsection)
    console.log("Selected video URL:", selectedSubsection.videoUrl)

    setVideoData(selectedSubsection)
    setPreviewSource(courseEntireData?.thumbnail || "")
    setVideoEnded(false)

  }, [
    courseSectionData,
    courseEntireData,
    courseId,
    sectionId,
    subSectionId,
    navigate,
  ])

  // Navigate to next lecture
  const goToNextVideo = () => {
    if (
      currentLectureIndex === -1 ||
      currentLectureIndex >= allLectures.length - 1
    ) {
      return
    }

    const nextLecture = allLectures[currentLectureIndex + 1]

    navigate(
      `/view-course/${courseId}/section/${nextLecture.sectionId}/sub-section/${nextLecture.subSectionId}`
    )
  }

  // Navigate to previous lecture
  const goToPrevVideo = () => {
    if (currentLectureIndex <= 0) return

    const previousLecture = allLectures[currentLectureIndex - 1]

    navigate(
      `/view-course/${courseId}/section/${previousLecture.sectionId}/sub-section/${previousLecture.subSectionId}`
    )
  }

  // Mark current lecture as completed
  const handleLectureCompletion = async () => {
    if (loading || !subSectionId) return

    try {
      setLoading(true)

      const res = await markLectureAsComplete(
        {
          courseId: courseId,
          subsectionId: subSectionId,
        },
        token
      )

      if (res) {
        const alreadyCompleted = completedLectures.some(
          (id) => String(id) === String(subSectionId)
        )

        if (!alreadyCompleted) {
          dispatch(updateCompletedLectures(subSectionId))
        }
      }
    } catch (error) {
      console.error("Error marking lecture as completed:", error)
    } finally {
      setLoading(false)
    }
  }

  const isCompleted = completedLectures.some(
    (id) => String(id) === String(subSectionId)
  )

  return (
    <div className="flex flex-col gap-5 text-white">

      {/* Video Player */}
      {!videoData ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <p>Loading lecture details...</p>
        </div>
      ) : !videoData.videoUrl ? (
        <img
          src={previewSource}
          alt="Course Preview"
          className="w-full rounded-md object-cover"
        />
      ) : (
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">

          <ReactPlayer
            src={videoData.videoUrl}
            controls
            width="100%"
            height="100%"
            onEnded={() => setVideoEnded(true)}
            ref={playerRef}
          />

          {/* Overlay displayed after video ends */}
          {videoEnded && (
            <div
              style={{
                backgroundImage:
                  "linear-gradient(to top, black, rgba(0,0,0,0.7), rgba(0,0,0,0.4))",
              }}
              className="absolute inset-0 z-[100] flex flex-col items-center justify-center gap-4"
            >

              {!isCompleted && (
                <IconBtn
                  disabled={loading}
                  onClick={handleLectureCompletion}
                  text={
                    loading ? "Loading..." : "Mark As Completed"
                  }
                />
              )}

              <IconBtn
                disabled={loading}
                onClick={() => {
                  playerRef.current?.seekTo(0)
                  setVideoEnded(false)
                }}
                text="Rewatch"
              />

              <div className="flex gap-4">

                {!isFirstVideo && (
                  <button
                    onClick={goToPrevVideo}
                    className="blackButton"
                  >
                    Prev
                  </button>
                )}

                {!isLastVideo && (
                  <button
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
      )}

      {/* Lecture Title */}
      <h1 className="mt-4 text-3xl font-semibold">
        {videoData?.title}
      </h1>

      {/* Lecture Description */}
      <p className="pt-2 pb-6">
        {videoData?.description}
      </p>

    </div>
  )
}

export default VideoDetails
