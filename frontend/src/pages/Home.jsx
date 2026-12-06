import React from 'react';
import { FaArrowRight } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { Link } from "react-router-dom";
import { HighlightText } from '../components/core/HomePage/HighlightText';
import { CTAButton } from "../components/core/HomePage/Button";
import { CodeBlocks } from "../components/core/HomePage/codeBlocks";
import banner from "../assets/Images/banner.mp4";
import { TimelineSection } from '../components/core/HomePage/TimelineSection';
import { LearningLanguageSection } from '../components/core/HomePage/LearningLanguageSection';
import { InstructionSection } from '../components/core/HomePage/InstructionSection';
import { ExploreMore } from '../components/core/HomePage/ExploreMore';
import Footer from '../components/common/Footer';
import ReviewSlider from '../components/common/ReviewSlider';

export const Home = () => {
  return (
    <div className="w-full overflow-x-hidden bg-[#060A14] text-white">
      {/* Section 1: Hero, Code Blocks & Explore More */}
      <section className="hero-grid-bg relative w-full pb-12 pt-10 sm:pt-14 lg:pb-16 lg:pt-20">
        <div className="mx-auto flex w-11/12 max-w-maxContent flex-col items-center justify-between">
          {/* Top Instructor Pill */}
          <Link to="/signup" className="group">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-richblack-100 shadow-lg backdrop-blur-md transition-all duration-200 hover:border-[#12D8FA]/50 hover:bg-white/[0.08] sm:px-6 sm:py-2 sm:text-sm">
              <HiSparkles className="text-yellow-50" />
              <span>Become an Instructor</span>
              <FaArrowRight className="text-xs transition-transform duration-200 group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Hero Heading */}
          <h1 className="mt-7 max-w-4xl text-center font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[54px] lg:leading-[1.15]">
            Empower Your Future with
            <HighlightText text={"Coding Skills"} />
          </h1>

          {/* Hero Subtitle */}
          <p className="mt-5 max-w-2xl text-center text-sm font-normal leading-relaxed text-richblack-200 sm:text-base md:text-lg">
            With our online coding courses, you can learn at your own pace, from anywhere in the world, and get access to hands-on projects, interactive quizzes, and personalized mentor feedback.
          </p>

          {/* Hero CTA Buttons */}
          <div className="mt-8 flex w-full max-w-md flex-col justify-center gap-3.5 sm:max-w-none sm:flex-row sm:gap-5">
            <CTAButton active={true} linkto="/signup">
              <div className="flex items-center gap-2">
                <span>Learn More</span>
                <FaArrowRight className="text-xs" />
              </div>
            </CTAButton>
            <CTAButton active={false} linkto="/login">
              Book a Demo
            </CTAButton>
          </div>

          {/* Quick Trust Stats */}
          <div className="mt-8 grid w-full max-w-2xl grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03] py-3.5 text-center backdrop-blur-md sm:py-4">
            <div className="px-2">
              <p className="font-display text-lg font-bold text-white sm:text-2xl">50+</p>
              <p className="text-[11px] text-richblack-300 sm:text-xs">Expert Courses</p>
            </div>
            <div className="px-2">
              <p className="font-display text-lg font-bold text-[#12D8FA] sm:text-2xl">10k+</p>
              <p className="text-[11px] text-richblack-300 sm:text-xs">Active Learners</p>
            </div>
            <div className="px-2">
              <p className="font-display text-lg font-bold text-yellow-50 sm:text-2xl">4.9★</p>
              <p className="text-[11px] text-richblack-300 sm:text-xs">Student Rating</p>
            </div>
          </div>

          {/* Video Banner Showcase */}
          <div className="relative my-10 w-full max-w-5xl sm:my-14">
            <div className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-r from-[#1FA2FF]/25 via-[#06D6A0]/20 to-[#7C3AED]/25 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-richblack-800 p-1.5 shadow-2xl sm:rounded-3xl sm:p-2">
              <video
                muted
                loop
                autoPlay
                playsInline
                className="w-full rounded-xl object-cover sm:rounded-2xl"
              >
                <source src={banner} type="video/mp4" />
              </video>
            </div>
          </div>

          {/* Code Section 1 */}
          <CodeBlocks
            position="lg:flex-row"
            heading={
              <h2 className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
                Unlock your
                <HighlightText text={"coding potential"} />
                {" "}with our online courses
              </h2>
            }
            subheading="Our courses are designed and taught by industry experts who have years of experience in software engineering and are passionate about sharing real-world knowledge."
            ctabutton1={{
              btnText: "Try it Yourself",
              linkto: "/signup",
              active: true,
            }}
            ctabutton2={{
              btnText: "Learn More",
              linkto: "/login",
              active: false,
            }}
            codeblock={`<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>EduHub Studio</title>\n</head>\n<body>\n  <h1><a href="/">Learnify</a></h1>\n  <nav>\n    <a href="/courses">Courses</a>\n    <a href="/projects">Projects</a>\n  </nav>\n</body>\n</html>`}
            codeColor="text-yellow-25"
            fileName="index.html"
            backgroundGradient={<div className="codeblock1 absolute" />}
          />

          {/* Code Section 2 */}
          <CodeBlocks
            position="lg:flex-row-reverse"
            heading={
              <h2 className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
                Start
                <HighlightText text={"coding in seconds"} />
                {" "}with guided practice
              </h2>
            }
            subheading="Go ahead, give it a try. Our hands-on learning environment means you'll be writing production-style code from your very first lesson."
            ctabutton1={{
              btnText: "Continue Lesson",
              linkto: "/signup",
              active: true,
            }}
            ctabutton2={{
              btnText: "Explore Catalog",
              linkto: "/login",
              active: false,
            }}
            codeblock={`import React from "react";\nimport { CourseCard } from "./EduHub";\n\nexport default function App() {\n  return (\n    <main className="hero-grid">\n      <h1>Build Real Projects</h1>\n      <CourseCard track="Full Stack" />\n    </main>\n  );\n}`}
            codeColor="text-[#7DD3FC]"
            fileName="App.jsx"
            backgroundGradient={<div className="codeblock2 absolute" />}
          />

          {/* Explore More Section */}
          <ExploreMore />
        </div>
      </section>

      {/* Section 2: Light Showcase, Skills, Timeline & Learning Language */}
      <section className="bg-[#F8FAFC] text-richblack-800">
        {/* Top Pattern Banner */}
        <div className="homepage_bg flex min-h-[220px] items-center justify-center py-12 sm:min-h-[280px] lg:pt-28">
          <div className="mx-auto flex w-11/12 max-w-maxContent flex-col items-center justify-center gap-6">
            <div className="flex w-full max-w-md flex-col justify-center gap-3.5 sm:max-w-none sm:flex-row sm:gap-5">
              <CTAButton active={true} linkto="/signup">
                <div className="flex items-center gap-2.5">
                  <span>Explore Full Catalog</span>
                  <FaArrowRight className="text-xs" />
                </div>
              </CTAButton>
              <CTAButton active={false} linkto="/about">
                Learn More
              </CTAButton>
            </div>
          </div>
        </div>

        {/* Skills Intro */}
        <div className="mx-auto w-11/12 max-w-maxContent py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start lg:gap-12">
            <h2 className="font-display text-2xl font-bold leading-snug text-richblack-900 sm:text-3xl lg:w-[46%] lg:text-4xl">
              Get the skills you need for a
              <HighlightText text={"job that is in demand."} />
            </h2>

            <div className="flex flex-col items-start gap-6 lg:w-[46%]">
              <p className="text-sm leading-relaxed text-richblack-600 sm:text-base">
                The modern EduHub ecosystem sets a higher standard. Today, becoming a competitive developer requires structured mentorship, practical projects, and real problem-solving skills.
              </p>
              <CTAButton active={true} linkto="/signup">
                Learn More
              </CTAButton>
            </div>
          </div>

          <TimelineSection />

          <LearningLanguageSection />
        </div>
      </section>

      {/* Section 3: Instructor & Learner Reviews */}
      <section className="w-full bg-[#060A14] py-14 text-white sm:py-20">
        <div className="mx-auto flex w-11/12 max-w-maxContent flex-col items-center justify-between gap-10">
          <InstructionSection />

          <div className="mt-8 w-full text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#12D8FA]">
              Community Stories
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              Reviews from other learners
            </h2>
          </div>

          <ReviewSlider />
        </div>
      </section>

      {/* Section 4: Footer */}
      <Footer />
    </div>
  );
};
