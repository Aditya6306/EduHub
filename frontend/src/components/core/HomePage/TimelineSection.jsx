import React from 'react';
import Logo1 from "../../../assets/TimeLineLogo/Logo1.svg";
import Logo2 from "../../../assets/TimeLineLogo/Logo2.svg";
import Logo3 from "../../../assets/TimeLineLogo/Logo3.svg";
import Logo4 from "../../../assets/TimeLineLogo/Logo4.svg";
import timelineImage from "../../../assets/Images/TimelineImage.png";

const timeline = [
  {
    Logo: Logo1,
    heading: "Leadership",
    Description: "Fully committed to the success of every learner",
  },
  {
    Logo: Logo2,
    heading: "Responsibility",
    Description: "Students will always be our top priority",
  },
  {
    Logo: Logo3,
    heading: "Flexibility",
    Description: "The ability to adapt is an essential skill",
  },
  {
    Logo: Logo4,
    heading: "Solve the problem",
    Description: "Code your way to a real-world solution",
  },
];

export const TimelineSection = () => {
  return (
    <div className="mt-12 lg:mt-16">
      <div className="flex flex-col items-center gap-12 lg:flex-row lg:gap-16">
        {/* Left Timeline Items */}
        <div className="flex w-full flex-col gap-6 lg:w-[44%]">
          {timeline.map((element, index) => (
            <div key={index} className="relative flex items-start gap-5">
              {/* Vertical connector line */}
              {index !== timeline.length - 1 && (
                <div className="absolute left-6 top-14 h-8 w-[1px] border-l-2 border-dashed border-richblack-200" />
              )}

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-richblack-50 bg-white shadow-md">
                <img src={element.Logo} alt={element.heading} className="h-6 w-6 object-contain" />
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-richblack-900">
                  {element.heading}
                </h3>
                <p className="mt-1 text-sm text-richblack-600 sm:text-base">
                  {element.Description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Right Image & Stats Badge */}
        <div className="relative w-full lg:w-[56%]">
          <div className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#1FA2FF]/20 to-[#06D6A0]/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl shadow-2xl">
            <img
              src={timelineImage}
              alt="Students collaborating"
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="relative z-10 mt-5 grid grid-cols-1 divide-y divide-caribbeangreen-400/30 rounded-2xl bg-gradient-to-r from-[#047857] to-[#065F46] p-5 text-white shadow-xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:w-[86%] lg:-translate-x-1/2 lg:translate-y-1/2 lg:py-6">
            <div className="flex items-center justify-center gap-4 pb-4 sm:pb-0 sm:pr-4">
              <p className="font-display text-3xl font-bold sm:text-4xl">10+</p>
              <p className="max-w-[90px] text-xs font-medium uppercase tracking-wider text-caribbeangreen-100">
                Years of Experience
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 pt-4 sm:pl-4 sm:pt-0">
              <p className="font-display text-3xl font-bold sm:text-4xl">250+</p>
              <p className="max-w-[90px] text-xs font-medium uppercase tracking-wider text-caribbeangreen-100">
                Types of Courses
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
