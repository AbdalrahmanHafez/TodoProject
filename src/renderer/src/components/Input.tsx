import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...rest }, ref) => {
    return (
      <input
        type="text"
        placeholder="Enter text here"
        className={`px-2 py-1 text-black bg-white border border-black rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 hover:bg-gray-50 transition-all duration-200 ${
          className ?? ""
        }`}
        ref={ref}
        {...rest}
      />
    );
  }
);

export default Input;
