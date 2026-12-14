import { useId, type SVGProps } from "react"

export interface CustomBrandIconProps extends SVGProps<SVGSVGElement> {
  color?: string
  size?: number | string
}

/** Claude Code's "Clawd" pixel mascot. */
export function ClawdIcon({ color = "currentColor", size = 24, ...props }: CustomBrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M4 5h16v4h3v3h-3v3H4v-3H1V9h3V5Zm4 3v3h2V8H8Zm6 0v3h2V8h-2Z"
      />
      <path d="M6 15h2v4H6zM9.5 15h2v4h-2zM12.5 15h2v4h-2zM16 15h2v4h-2z" />
    </svg>
  )
}

/** OpenAI Codex mark: a cloud with a terminal prompt cut out. */
export function CodexIcon({ color = "currentColor", size = 24, ...props }: CustomBrandIconProps) {
  const maskId = useId()
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      {...props}
    >
      <defs>
        <mask id={maskId}>
          <g fill="#fff">
            <circle cx="12" cy="5.5" r="4.5" />
            <circle cx="6" cy="9" r="4" />
            <circle cx="18" cy="9" r="4" />
            <circle cx="6" cy="15.5" r="4" />
            <circle cx="18" cy="15.5" r="4" />
            <circle cx="12" cy="18" r="4.5" />
            <rect x="6" y="6" width="12" height="12" />
          </g>
          <g
            fill="none"
            stroke="#000"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7.5 9.5 10 12l-2.5 2.5" />
            <path d="M12.5 14.5h4" />
          </g>
        </mask>
      </defs>
      <rect width="24" height="24" fill={color} mask={`url(#${maskId})`} />
    </svg>
  )
}
