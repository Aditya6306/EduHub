import React from 'react';
import { HighlightText } from './HighlightText';
import know_your_progress from "../../../assets/Images/Know_your_progress.png";
import compare_with_others from "../../../assets/Images/Compare_with_others.png";
import plan_your_lesson from "../../../assets/Images/Plan_your_lessons.png";
import { CTAButton } from './Button';

export const LearningLanguageSection = () => {
  return (
    <div className="mt-20 sm:mt-24 lg:mt-36">
      <div className="mx-auto flex flex-col items-center gap-5">
        <h2 className="text-center font-display text-2xl font-bold text-richblack-900 sm:text-3xl lg:text-4xl">
          Your Swiss knife for
          <HighlightText text={"learning any language"} />
        </h2>

        <p className="mx-auto max-w-2xl text-center text-sm font-normal leading-relaxed text-richblack-600 sm:text-base">
          Using spin making learning multiple languages easy. With 20+ languages, realistic voice-over, progress tracking, custom schedules, and more.
        </p>

        {/* Responsive 3-card preview */}
        <div className="mt-6 flex w-full flex-col items-center justify-center gap-6 md:flex-row md:gap-4 lg:mt-8 lg:gap-0">
          <img
            src={know_your_progress}
            alt="Know your progress"
            className="w-64 object-contain drop-shadow-xl transition-transform duration-300 hover:-translate-y-2 sm:w-72 md:w-56 lg:w-auto lg:-mr-28"
          />
          <img
            src={compare_with_others}
            alt="Compare with others"
            className="z-10 w-64 object-contain drop-shadow-2xl transition-transform duration-300 hover:-translate-y-2 sm:w-72 md:w-60 lg:w-auto"
          />
          <img
            src={plan_your_lesson}
            alt="Plan your lessons"
            className="w-64 object-contain drop-shadow-xl transition-transform duration-300 hover:-translate-y-2 sm:w-72 md:w-56 lg:w-auto lg:-ml-32"
          />
        </div>

        <div className="mt-4 w-full sm:w-fit">
          <CTAButton active={true} linkto="/signup">
            Learn More
          </CTAButton>
        </div>
      </div>
    </div>
  )
}
