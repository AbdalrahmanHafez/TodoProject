export default function Button({
  className,
  children,
  onClick,
  ...rest
}: {
  className?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  rest?: unknown;
}) {
  return (
    <button
      className={`px-2 py-1 text-black font-medium bg-white border border-black rounded-lg shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 transform hover:scale-102 transition-all duration-200 active:scale-95 cursor-pointer ${
        className ?? className
      }`}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}
