import React from 'react'
export function Divider({ text }) {
  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t-[1px] bg-slate-600"></div>
      </div>
      <div className="flex justify-center relative">
        <span
          className="bg-[var(--bg-color)]"
          style={{
            paddingInline: '0.5rem'
          }}
        >
          {text}
        </span>
      </div>
    </div>
  )
}
