import { useId, type SVGProps } from "react"

export interface CustomBrandIconProps extends SVGProps<SVGSVGElement> {
  color?: string
  size?: number | string
}

/** Claude Code's "Clawd" pixel mascot, on the 16x16 grid of the official art. */
export function ClawdIcon({ color = "currentColor", size = 24, ...props }: CustomBrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      {...props}
    >
      <g fill={color}>
        <rect x="2" y="6" width="12" height="8" />
        <rect x="0" y="11" width="2" height="2" />
        <rect x="14" y="11" width="2" height="2" />
        <rect x="3" y="14" width="1" height="2" />
        <rect x="5" y="14" width="1" height="2" />
        <rect x="10" y="14" width="1" height="2" />
        <rect x="12" y="14" width="1" height="2" />
      </g>
      <g fill="#000">
        <rect x="4" y="8" width="1" height="2" />
        <rect x="11" y="8" width="1" height="2" />
      </g>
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

/** Official two-colour Java cup logo (traced from the brand artwork). */
export function JavaIcon({ size = 24, ...props }: CustomBrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 328 328"
      width={size}
      height={size}
      {...props}
    >
      <path fill="#F58219" fillRule="evenodd" d="M231 69L225 70L222 72L207 77L190 86L179 94L171 102L165 112L163 118L163 131L164 132L164 135L169 146L173 152L178 157L183 166L183 176L176 189L183 184L194 173L199 161L198 152L195 146L185 132L181 123L180 116L182 109L185 104L199 90L214 79ZM196 2L195 2L196 4L196 10L197 11L196 24L193 34L188 43L175 58L145 82L130 96L122 107L119 116L120 128L126 141L135 153L159 177L160 177L160 176L141 148L138 142L135 133L135 121L138 112L147 99L155 91L168 81L186 63L194 52L199 42L202 32L202 16L200 9Z" />
      <path fill="#5382A1" fillRule="evenodd" d="M282 298L269 306L255 311L252 311L239 315L235 315L234 316L215 318L214 319L206 319L205 320L197 320L196 321L182 321L181 322L121 322L120 321L106 321L105 320L89 319L88 318L86 318L86 319L94 322L98 322L104 324L119 325L120 326L130 326L131 327L196 327L197 326L218 325L219 324L238 322L263 315L274 309L280 303ZM41 298L44 301L52 304L70 306L71 307L78 307L79 308L86 308L87 309L97 309L98 310L108 310L109 311L130 311L131 312L183 311L184 310L193 310L194 309L203 309L204 308L217 307L218 306L228 305L237 302L241 302L253 298L263 293L267 289L268 285L263 281L264 283L263 287L260 290L254 293L244 296L239 296L238 297L227 298L226 299L219 299L218 300L197 301L196 302L180 302L179 303L121 303L120 302L106 302L105 301L88 300L82 298L77 298L63 293L61 290L65 286L71 283L81 281L82 280L86 280L87 279L92 279L92 278L89 278L88 277L80 277L79 278L74 278L73 279L66 280L57 283L47 288L41 294ZM103 262L103 266L108 271L114 274L123 277L127 277L133 279L140 279L141 280L170 280L171 279L178 279L179 278L184 278L185 277L197 275L213 269L195 260L188 262L177 263L176 264L167 264L166 265L143 265L142 264L124 263L123 262L120 262L115 259L116 254L108 257ZM93 228L94 233L102 238L112 241L116 241L117 242L134 243L135 244L175 243L176 242L183 242L184 241L189 241L190 240L205 238L217 234L217 233L212 231L206 226L191 228L190 229L185 229L184 230L166 231L165 232L135 232L134 231L114 230L109 228L106 225L106 223L109 218L101 221L95 225ZM67 199L70 202L84 206L90 206L91 207L115 208L116 209L148 209L149 208L166 208L167 207L177 207L178 206L186 206L187 205L199 204L200 203L217 200L219 198L229 193L218 194L211 196L197 197L196 198L175 199L174 200L152 200L151 201L117 201L116 200L104 200L103 199L94 198L92 197L90 194L93 191L101 187L116 182L123 181L123 180L116 180L115 181L102 182L79 189L69 194L67 196ZM271 181L260 177L250 177L243 179L238 182L238 183L240 183L244 181L252 181L262 186L267 192L269 202L268 203L268 207L263 216L251 228L241 235L231 240L231 241L243 238L257 232L268 225L277 216L282 205L282 196L277 186Z" />
    </svg>
  )
}
