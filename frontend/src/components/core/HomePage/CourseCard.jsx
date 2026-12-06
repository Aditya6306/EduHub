import React from 'react'
import { HiUsers } from "react-icons/hi"
import { ImTree } from "react-icons/im"

export const CourseCard = ({ cardData, currentCard, setCurrentCard }) => {
  const isActive = currentCard === cardData?.heading;
  const lessons = cardData?.lessionNumber ?? cardData?.lessonNumber ?? 6;

  return (
    <button
      type="button"
      onClick={() => setCurrentCard(cardData?.heading)}
      className={`group flex h-full min-h-[260px] w-full flex-col justify-between rounded-2xl text-left transition-all duration-300 ${
        isActive
          ? "bg-white text-richblack-900 shadow-[10px_10px_0px_0px_#FFD60A] ring-1 ring-black/5"
          : "border border-white/10 bg-[#0D1426]/95 text-richblack-25 hover:-translate-y-1 hover:border-[#12D8FA]/40 hover:bg-[#111B33]"
      }`}
    >
      {/* Top Content */}
      <div className="flex flex-col gap-3 border-b border-dashed px-6 pb-8 pt-6 border-current/15">
        <div className="flex items-center justify-between gap-2">
          <h3
            className={`font-display text-lg font-bold sm:text-xl ${
              isActive ? "text-richblack-900" : "text-white"
            }`}
          >
            {cardData?.heading}
          </h3>
          {isActive && (
            <span className="rounded-full bg-yellow-50/25 px-2.5 py-0.5 text-[11px] font-semibold text-richblack-900">
              Popular
            </span>
          )}
        </div>

        <p
          className={`text-sm leading-relaxed ${
            isActive ? "text-richblack-600" : "text-richblack-300"
          }`}
        >
          {cardData?.description}
        </p>
      </div>

      {/* Bottom Meta */}
      <div
        className={`flex items-center justify-between px-6 py-4 text-sm font-medium ${
          isActive ? "text-blue-300" : "text-richblack-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <HiUsers className="text-base" />
          <span>{cardData?.level}</span>
        </div>

        <div className="flex items-center gap-2">
          <ImTree className="text-base" />
          <span>{lessons} Lessons</span>
        </div>
      </div>
    </button>
  )
}
