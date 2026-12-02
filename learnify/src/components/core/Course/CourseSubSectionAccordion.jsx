
import React from "react"
import { useNavigate, useParams } from "react-router-dom"
import { HiOutlineVideoCamera } from "react-icons/hi"

function CourseSubSectionAccordion({ subSec, sectionId }) {
  const navigate = useNavigate()
  const { courseId } = useParams()

  const subsectionId = subSec?.id ?? subSec?._id

  const handleVideoClick = () => {
    if (!courseId || !sectionId || !subsectionId) {
      console.error("Missing navigation IDs:", {
        courseId,
        sectionId,
        subsectionId,
      })
      return
    }

    const targetUrl = `/view-course/${courseId}/section/${sectionId}/sub-section/${subsectionId}`

    console.log("Navigating to:", targetUrl)

    navigate(targetUrl)
  }

  return (
    <div
      onClick={handleVideoClick}
      className="flex justify-between py-2 px-2 cursor-pointer hover:bg-richblack-700 rounded-md"
    >
      <div className="flex items-center gap-2">
        <HiOutlineVideoCamera />
        <p>{subSec?.title}</p>
      </div>
    </div>
  )
}

export default CourseSubSectionAccordion
