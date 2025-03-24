import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...rest }, ref) => {
  return (
    <input
      type="text"
      placeholder="Enter text here"
      className={`px-2 py-1 text-white border border-white rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-gray-300 focus:ring-opacity-50 hover:bg-white/10 transition-all duration-200 ${
        className ?? ''
      }`}
      ref={ref}
      {...rest}
    />
  )
})

Input.displayName = 'Input'

export default Input
