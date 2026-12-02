
import { useEffect, useState } from "react"
import { BsChevronDown } from "react-icons/bs"
import { IoIosArrowBack } from "react-icons/io"
import { useSelector } from "react-redux"
import { useLocation, useNavigate, useParams } from "react-router-dom"

import IconBtn from "../../common/IconBtn"

export default function VideoDetailsSidebar({ setReviewModal }) {
  const [activeStatus, setActiveStatus] = useState(null)
  const [videoBarActive, setVideoBarActive] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()
  const { courseId, sectionId, subSectionId } = useParams()

  const {
    courseSectionData = [],
    courseEntireData,
    totalNoOfLectures,
    completedLectures = [],
  } = useSelector((state) => state.viewCourse)

  useEffect(() => {
    if (!courseSectionData.length) return

    const currentSection = courseSectionData.find(
      (section) => String(section.id) === String(sectionId)
    )

    const currentSubSection = currentSection?.subSection?.find(
      (subSection) => String(subSection.id) === String(subSectionId)
    )

    setActiveStatus(currentSection?.id ?? null)
    setVideoBarActive(currentSubSection?.id ?? null)

  }, [courseSectionData, sectionId, subSectionId, location.pathname])

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-[320px] max-w-[350px] flex-col border-r border-richblack-700 bg-richblack-800">

      <div className="mx-5 flex flex-col gap-y-4 border-b border-richblack-600 py-5 text-lg font-bold text-richblack-25">

        <div className="flex w-full items-center justify-between">
          <div
            onClick={() => navigate("/dashboard/enrolled-courses")}
            className="flex h-[35px] w-[35px] cursor-pointer items-center justify-center rounded-full bg-richblack-100 p-1 text-richblack-700"
            title="back"
          >
            <IoIosArrowBack size={30} />
          </div>

          <IconBtn
            text="Add Review"
            customClasses="ml-auto"
            onclick={() => setReviewModal(true)}
          />
        </div>

        <div className="flex flex-col">
          <p>{courseEntireData?.courseName}</p>
          <p className="text-sm font-semibold text-richblack-500">
            {completedLectures.length} / {totalNoOfLectures}
          </p>
        </div>
      </div>

      <div className="h-[calc(100vh-5rem)] overflow-y-auto">

        {courseSectionData.map((course) => (
          <div
            className="mt-2 cursor-pointer text-sm text-richblack-5"
            key={course.id}
          >
            {/* Section */}
            <div
              className="flex flex-row justify-between bg-richblack-600 px-5 py-4"
              onClick={() =>
                setActiveStatus(
                  activeStatus === course.id ? null : course.id
                )
              }
            >
              <div className="w-[70%] font-semibold">
                {course.sectionName}
              </div>

              <span
                className={`transition-all duration-500 ${
                  activeStatus === course.id
                    ? "rotate-0"
                    : "rotate-180"
                }`}
              >
                <BsChevronDown />
              </span>
            </div>

            {/* Subsections */}
            {activeStatus === course.id && (
              <div>
                {(course.subSection || []).map((topic) => (
                  <div
                    key={topic.id}
                    className={`flex cursor-pointer gap-3 px-5 py-2 ${
                      videoBarActive === topic.id
                        ? "bg-yellow-200 font-semibold text-richblack-800"
                        : "hover:bg-richblack-900"
                    }`}
                    onClick={() => {
                      navigate(
                        `/view-course/${courseId}/section/${course.id}/sub-section/${topic.id}`
                      )
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={completedLectures.some(
                        (id) => String(id) === String(topic.id)
                      )}
                      onChange={() => {}}
                      onClick={(e) => e.stopPropagation()}
                    />

                    {topic.title}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
