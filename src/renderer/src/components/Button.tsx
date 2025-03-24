export default function Button({
  className,
  children,
  onClick,
  ...rest
}: {
  className?: string
  children: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  rest?: unknown
}) {
  return (
    <button
      className={`px-2 py-1 text-white font-medium bg-transparent border-1 border-white rounded-sm shadow-sm hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-white focus:ring-opacity-50 transform  transition-all duration-200 cursor-pointer ${
        className ?? className
      }`}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}
