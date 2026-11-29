import type { ButtonHTMLAttributes, ReactNode } from "react"

type ApplyNowButtonProps = {
  children?: ReactNode
  /** Set to false when the button already contains its own arrow. */
  withIcon?: boolean
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">

/**
 * Shiny pill button with a sweeping light effect on hover.
 * The styling lives in `src/styles/shine-button.css`.
 */
export default function ApplyNowButton({
  children = "Apply Now",
  className,
  type = "button",
  withIcon = true,
  ...props
}: ApplyNowButtonProps) {
  return (
    <button
      type={type}
      className={className ? `shine-button ${className}` : "shine-button"}
      {...props}
    >
      {children}
      {withIcon && (
        <svg className="shine-button__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  )
}
