// Layered canyon silhouettes behind the interactive model. Stable on server and client.
export default function Horizon() {
  return (
    <div className="port-sky" aria-hidden>
      <svg viewBox="0 0 1000 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="distant" x2="0" y2="1">
            <stop stopColor="var(--cliff)" />
            <stop offset="1" stopColor="var(--haze)" />
          </linearGradient>
          <linearGradient id="nearby" x2="0" y2="1">
            <stop stopColor="var(--stone)" />
            <stop offset="1" stopColor="#0a101c" />
          </linearGradient>
          <linearGradient id="streak">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
        </defs>
        {Array.from({ length: 168 }, (_, i) => (
          <circle
            key={i}
            cx={100 + ((i * 313.27) % 900)}
            cy={(i * i * 4.279) % 355}
            r={i % 12 === 0 ? 1.55 : 0.88}
            fill="#fff8df"
            opacity={0.16 + (i % 7) * 0.101}
          />
        ))}
        <g fill="none" stroke="#ffe1c5" opacity=".24">
          <ellipse
            cx="761"
            cy="302"
            rx="397"
            ry="217"
            transform="rotate(-29 761 302)"
          />
          <ellipse
            cx="761"
            cy="302"
            rx="410"
            ry="226"
            strokeDasharray="2 10"
            transform="rotate(-29 761 302)"
          />
        </g>
        <g stroke="url(#streak)" strokeWidth="1.4" opacity=".85">
          <path d="M660 42l-99 51" transform="translate(1220 0) scale(-1 1)" />
          <path d="M862 110l82 -43" />
        </g>
        <g fill="#fff1db">
          <circle cx="937" cy="67" r="2" />
          <circle cx="633" cy="112" r="1.8" />
        </g>
        <path
          fill="url(#distant)"
          d="M0 408L274 347 312 340 357 365 428 329 451 325 465 291 481 284 500 285 509 300 518 330 550 340 563 319 577 312 601 314 612 336 658 357 732 324 753 310 788 326 814 318 854 323 882 293 891 259 907 257 911 281 927 285 940 310 959 299 984 268 1000 261V600H0Z"
        />
        <path
          fill="var(--rim)"
          opacity=".55"
          d="M882 293L891 259 907 257 897 266 894 302 854 323Z M481 284L500 285 509 300 518 330 509 322 494 293Z"
        />
        <path
          fill="var(--mesa)"
          d="M0 470L304 401 455 386 494 351 545 389 626 365 703 408 816 367 936 353 950 310 965 306 971 229 985 220 1000 219V600H0Z"
        />
        <path
          fill="var(--rim)"
          opacity=".5"
          d="M965 306L971 229 985 220 1000 219 981 230 978 306 968 324 936 353 950 310Z"
        />
        <path
          fill="url(#nearby)"
          d="M0 517L338 408 451 427 477 384 491 380 505 319 523 319 531 372 559 392 603 439 691 453 850 466 915 426 946 414 971 385 984 382 1000 362V600H0Z"
        />
        <path
          fill="#0c111f"
          opacity=".69"
          d="M0 560L446 477 546 472 625 503 844 522 935 465 1000 433V600H0Z"
        />
        <g stroke="var(--rim)" opacity=".46">
          <path d="M962 441l38 -18M915 476l78 -34M960 470l40 -16M479 426l85 19" />
        </g>
      </svg>
    </div>
  );
}
