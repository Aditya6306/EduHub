import React, { useState } from 'react'
import { HomePageExplore } from '../../../data/homepage-explore';
import { HighlightText } from './HighlightText';
import { CourseCard } from './CourseCard';

const tabsName = [
  "Free",
  "New to coding",
  "Most popular",
  "Skills paths",
  "Career paths",
];

export const ExploreMore = () => {
  const [currentTab, setCurrentTab] = useState(tabsName[0]);
  const [courses, setCourses] = useState(HomePageExplore[0].courses);
  const [currentCard, setCurrentCard] = useState(HomePageExplore[0].courses[0].heading);

  const setMyCards = (value) => {
    setCurrentTab(value);
    const result = HomePageExplore.filter((course) => course.tag === value);
    if (result.length > 0) {
      setCourses(result[0].courses);
      setCurrentCard(result[0].courses[0].heading);
    }
  };

  return (
    <div className="mt-12 flex w-full flex-col items-center lg:mt-20">
      {/* Heading */}
      <h2 className="text-center font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
        Unlock the
        <HighlightText text={"Power of Code"} />
      </h2>
      <p className="mt-2.5 text-center text-sm text-richblack-200 sm:text-base">
        Learn to build anything you can imagine
      </p>

      {/* Responsive Tabs Bar */}
      <div className="no-scrollbar mt-7 flex w-full max-w-max items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-md">
        {tabsName.map((element, index) => (
          <button
            type="button"
            key={index}
            onClick={() => setMyCards(element)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 sm:px-6 sm:text-sm ${
              currentTab === element
                ? "bg-gradient-to-r from-[#1FA2FF] to-[#06D6A0] font-semibold text-richblack-900 shadow-md"
                : "text-richblack-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            {element}
          </button>
        ))}
      </div>

      {/* Cards Grid (flows cleanly on mobile/tablet, overlaps smoothly on lg+) */}
      <div className="relative z-20 mt-8 grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:mt-12 lg:-mb-32 lg:grid-cols-3 lg:gap-8">
        {courses.map((element, index) => (
          <CourseCard
            key={index}
            cardData={element}
            currentCard={currentCard}
            setCurrentCard={setCurrentCard}
          />
        ))}
      </div>
    </div>
  )
}
