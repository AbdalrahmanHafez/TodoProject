import { useEffect, useRef } from 'react'
import Button from './Button'

type Props = {
  isOpen: boolean
  onClose: () => void
  onSubmit: (minutes: number) => void
}

export default function TimeInputModal({ isOpen, onClose, onSubmit }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }

    // Handle escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Handle outside click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <div ref={modalRef} className="bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-700">
        <h3 className="text-lg font-medium mb-4 text-white">Enter time in minutes</h3>
        <input
          ref={inputRef}
          type="number"
          min="1"
          className="w-full p-2 rounded mb-4 bg-slate-700 text-white border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Minutes"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && inputRef.current?.value) {
              onSubmit(Number(inputRef.current.value))
              onClose()
            }
          }}
        />
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              if (inputRef.current?.value) {
                onSubmit(Number(inputRef.current.value))
                onClose()
              }
            }}
          >
            Set Time
          </Button>
        </div>
      </div>
    </div>
  )
}
