export function YinYangArtwork() {
  return (
    <div className="artwork-shell" data-artwork>
      <svg
        className="yin-yang-artwork"
        viewBox="0 0 800 800"
        role="img"
        aria-labelledby="artwork-title"
      >
        <title id="artwork-title">
          An imperfect Yin-Yang formed by black and white ink brush strokes
        </title>
        <defs>
          <filter id="ink-displacement" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.035"
              numOctaves="3"
              seed="18"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="11"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="dry-ink" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.025"
              numOctaves="4"
              seed="12"
              result="grain"
            />
            <feComposite in="grain" in2="SourceGraphic" operator="in" result="texture" />
            <feBlend in="SourceGraphic" in2="texture" mode="multiply" />
          </filter>
          <linearGradient id="black-ink" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#080808" />
            <stop offset="0.45" stopColor="#252525" />
            <stop offset="0.72" stopColor="#080808" />
            <stop offset="1" stopColor="#36332e" />
          </linearGradient>
          <linearGradient id="white-ink" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#d8d5cf" />
            <stop offset="0.4" stopColor="#ffffff" />
            <stop offset="0.68" stopColor="#eeece6" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        <g className="ink-underpaint" data-underpaint opacity="0.12">
          <path
            d="M 407 87 C 565 95 695 210 705 370 C 717 554 585 693 409 714 C 236 724 105 589 98 416 C 91 264 179 142 305 107"
            fill="none"
            stroke="currentColor"
            strokeWidth="88"
            strokeLinecap="round"
          />
          <path
            d="M 407 87 C 322 149 283 236 321 318 C 361 406 456 420 492 498 C 529 578 488 658 409 714"
            fill="none"
            stroke="currentColor"
            strokeWidth="76"
            strokeLinecap="round"
          />
        </g>

        <g className="balance-body" data-completion>
          <path
            className="balance-lobe balance-paper"
            d="M 403 88 C 578 90 710 228 710 400 C 710 570 574 711 402 712 C 491 646 531 560 491 483 C 454 412 360 394 320 315 C 280 236 313 145 403 88 Z"
          />
          <path
            className="balance-lobe balance-ink"
            d="M 402 712 C 228 712 90 574 90 400 C 90 229 226 88 403 88 C 313 145 280 236 320 315 C 360 394 454 412 491 483 C 531 560 491 646 402 712 Z"
          />
        </g>

        <g className="brush-group brush-group-black">
          <path
            className="brush-stroke brush-shadow"
            data-stroke="black-ghost"
            pathLength="1"
            d="M 400 90 C 562 84 697 210 706 384 C 717 565 581 703 405 710 C 238 718 105 585 98 411 C 92 272 176 153 294 111"
          />
          <path
            className="brush-stroke brush-main black-ink"
            data-stroke="black"
            pathLength="1"
            d="M 400 90 C 562 84 697 210 706 384 C 717 565 581 703 405 710 C 238 718 105 585 98 411 C 92 272 176 153 294 111"
          />
          <path
            className="brush-stroke brush-dry black-ink"
            data-stroke="black-dry"
            pathLength="1"
            d="M 392 74 C 557 93 680 207 694 382 C 704 541 587 681 419 698"
          />
          <path
            className="brush-stroke inner-stroke black-ink"
            data-stroke="black-inner"
            pathLength="1"
            d="M 400 90 C 313 148 281 239 321 320 C 363 405 458 418 492 497 C 529 578 487 658 405 710"
          />
        </g>

        <g className="brush-group brush-group-white">
          <path
            className="brush-stroke brush-shadow"
            data-stroke="white-ghost"
            pathLength="1"
            d="M 405 710 C 241 718 105 584 98 411 C 92 271 177 153 294 111"
          />
          <path
            className="brush-stroke brush-main white-ink"
            data-stroke="white"
            pathLength="1"
            d="M 405 710 C 241 718 105 584 98 411 C 92 271 177 153 294 111"
          />
          <path
            className="brush-stroke brush-dry white-ink"
            data-stroke="white-dry"
            pathLength="1"
            d="M 394 721 C 226 701 111 576 109 410 C 107 288 175 176 286 126"
          />
          <path
            className="brush-stroke inner-stroke white-ink"
            data-stroke="white-inner"
            pathLength="1"
            d="M 405 710 C 487 658 529 578 492 497 C 458 418 363 405 321 320 C 281 239 313 148 400 90"
          />
        </g>

        <g className="yin-dots">
          <path
            data-dot="ink"
            className="dot ink-dot"
            d="M 401 210 C 435 209 456 232 455 264 C 453 296 430 317 399 317 C 367 316 345 293 345 261 C 346 230 369 211 401 210 Z"
          />
          <path
            data-dot="paper"
            className="dot paper-dot"
            d="M 402 490 C 435 490 455 512 455 545 C 455 577 432 598 399 598 C 367 598 346 574 345 543 C 346 513 369 491 402 490 Z"
          />
        </g>
      </svg>
    </div>
  );
}
