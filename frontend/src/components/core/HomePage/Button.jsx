import React from 'react'
import { Link } from 'react-router-dom'

export const CTAButton = ({ children, active, linkto }) => {
  return (
    <Link to={linkto} className="w-full sm:w-auto">
      <div
        className={`inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-center text-sm font-semibold tracking-wide transition-all duration-200 sm:w-auto ${
          active
            ? "bg-gradient-to-r from-yellow-50 to-[#FFB703] text-richblack-900 shadow-lg shadow-yellow-50/20 hover:-translate-y-0.5 hover:shadow-yellow-50/35"
            : "border border-white/15 bg-richblack-800/80 text-richblack-5 backdrop-blur-sm hover:-translate-y-0.5 hover:border-white/30 hover:bg-richblack-700/80"
        }`}
      >
        {children}
      </div>
    </Link>
  )
}
