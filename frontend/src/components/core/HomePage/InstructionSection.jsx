import React from 'react';
import Instructor from "../../../assets/Images/Instructor.png"
import { HighlightText } from './HighlightText';
import { CTAButton } from './Button';
import { FaArrowRight } from 'react-icons/fa'

export const InstructionSection = () => {
  return (
    <div className="w-full py-6 sm:py-10">
      <div className="flex flex-col-reverse items-center gap-10 lg:flex-row lg:gap-16">
        {/* Left Image */}
        <div className="relative w-full max-w-lg lg:w-1/2">
          <div className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#1FA2FF]/20 via-transparent to-[#06D6A0]/20 blur-2xl" />
          <img
            src={Instructor}
            alt="Become an Instructor"
            className="relative w-full rounded-2xl border border-white/10 object-cover shadow-[-12px_-12px_0px_0px_rgba(255,255,255,0.08)]"
          />
        </div>

        {/* Right Copy */}
        <div className="flex w-full flex-col items-center gap-6 text-center lg:w-1/2 lg:items-start lg:text-left">
          <h2 className="max-w-md font-display text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
            Become an
            <HighlightText text={"Instructor"} />
          </h2>

          <p className="max-w-lg text-sm font-normal leading-relaxed text-richblack-200 sm:text-base">
            Instructors from around the world teach thousands of students on EduHub. We give you the studio tools, analytics, and audience to share what you love.
          </p>

          <div className="mt-2 w-full sm:w-fit">
            <CTAButton active={true} linkto="/signup">
              <div className="flex items-center gap-2.5">
                <span>Start Teaching Today</span>
                <FaArrowRight className="text-xs" />
              </div>
            </CTAButton>
          </div>
        </div>
      </div>
    </div>
  )
}
