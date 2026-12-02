
import { useEffect, useRef, useState } from "react"
import { AiOutlineDown } from "react-icons/ai"

import CourseSubSectionAccordion from "./CourseSubSectionAccordion"

export default function CourseAccordionBar({
  course,
  isActive,
  handleActive,
}) {
  const contentEl = useRef(null)

  const sectionId = String(course?.id ?? course?._id ?? "")

  const [active, setActive] = useState(false)
  const [sectionHeight, setSectionHeight] = useState(0)

  useEffect(() => {
    setActive(isActive?.some((id) => String(id) === sectionId))
  }, [isActive, sectionId])

  useEffect(() => {
    setSectionHeight(
      active ? contentEl.current?.scrollHeight ?? 0 : 0
    )
  }, [active, course?.subSections, course?.subSection])

  const subsections = course?.subSections ?? course?.subSection ?? []

  return (
    <div className="overflow-hidden border border-solid border-richblack-600 bg-richblack-700 text-richblack-5 last:mb-0">
      <div>
        <div
          className="flex cursor-pointer items-start justify-between bg-opacity-20 px-7 py-6 transition-[0.3s]"
          onClick={() => handleActive(sectionId)}
        >
          <div className="flex items-center gap-2">
            <i className={active ? "rotate-180" : "rotate-0"}>
              <AiOutlineDown />
            </i>

            <p>{course?.sectionName}</p>
          </div>

          <div className="space-x-4">
            <span className="text-yellow-25">
              {`${subsections.length} lecture(s)`}
            </span>
          </div>
        </div>
      </div>

      <div
        ref={contentEl}
        className="relative h-0 overflow-hidden bg-richblack-900 transition-[height] duration-[0.35s] ease-[ease]"
        style={{ height: sectionHeight }}
      >
        <div className="text-textHead flex flex-col gap-2 px-7 py-6 font-semibold">
          {subsections.map((subSec) => (
            <CourseSubSectionAccordion
              sectionId={sectionId}
              subSec={subSec}
              key={String(subSec?.id ?? subSec?._id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
