import React from 'react'

export const HighlightText = ({ text }) => {
  return (
    <span className="bg-gradient-to-r from-[#38BDF8] via-[#12D8FA] to-[#06D6A0] bg-clip-text font-bold text-transparent">
      {" "}
      {text}
    </span>
  )
}
