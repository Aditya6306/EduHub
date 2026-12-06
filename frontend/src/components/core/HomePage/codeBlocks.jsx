import React from 'react'
import { CTAButton } from './Button'
import { FaArrowRight } from "react-icons/fa"
import { TypeAnimation } from 'react-type-animation'

export const CodeBlocks = ({
  position,
  heading,
  subheading,
  ctabutton1,
  ctabutton2,
  codeblock,
  backgroundGradient,
  codeColor,
  fileName = "index.html",
}) => {
  const lineCount = Math.max(codeblock ? codeblock.split("\n").length : 10, 10);

  return (
    <div
      className={`flex flex-col ${position} my-12 w-full items-center justify-between gap-10 lg:my-20 lg:gap-14`}
    >
      {/* Left Content */}
      <div className="flex w-full flex-col items-center gap-6 text-center lg:w-[48%] lg:items-start lg:text-left">
        {heading}
        <p className="max-w-xl text-sm font-normal leading-relaxed text-richblack-200 sm:text-base">
          {subheading}
        </p>

        <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <CTAButton active={ctabutton1.active} linkto={ctabutton1.linkto}>
            <div className="flex items-center gap-2">
              <span>{ctabutton1.btnText}</span>
              <FaArrowRight className="text-xs" />
            </div>
          </CTAButton>
          <CTAButton active={ctabutton2.active} linkto={ctabutton2.linkto}>
            {ctabutton2.btnText}
          </CTAButton>
        </div>
      </div>

      {/* Right Code Window */}
      <div className="relative w-full max-w-[560px] lg:w-[48%]">
        {backgroundGradient}
        <div className="code-border relative z-10 overflow-hidden rounded-2xl">
          {/* IDE Window Top Bar */}
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
              <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
              <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
            </div>
            <span className="rounded-md bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-richblack-200">
              {fileName}
            </span>
            <span className="text-[11px] font-medium text-[#06D6A0]">● Live</span>
          </div>

          {/* Code Body */}
          <div className="flex flex-row overflow-x-auto px-3 py-4 sm:px-4 sm:py-5">
            <div className="flex w-9 shrink-0 select-none flex-col text-right font-mono text-xs leading-6 text-richblack-400 sm:w-10 sm:text-sm sm:leading-7">
              {Array.from({ length: lineCount }, (_, idx) => (
                <p key={idx}>{idx + 1}</p>
              ))}
            </div>

            <div
              className={`min-w-0 flex-1 pl-3 font-mono text-xs font-medium leading-6 sm:pl-4 sm:text-sm sm:leading-7 ${codeColor}`}
            >
              <TypeAnimation
                sequence={[codeblock, 2000, ""]}
                repeat={Infinity}
                cursor={true}
                style={{
                  whiteSpace: "pre-wrap",
                  display: "block",
                  wordBreak: "break-word",
                }}
                omitDeletionAnimation={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
