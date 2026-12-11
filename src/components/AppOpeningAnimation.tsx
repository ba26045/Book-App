"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export function AppOpeningAnimation({ onFinished }: { onFinished: () => void }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const skipButtonRef = useRef<HTMLButtonElement>(null);

  function finish() {
    if (document.activeElement === skipButtonRef.current) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }

    onFinished();
  }

  return (
    <div className={`opening-animation${imageLoaded ? " is-ready" : ""}`}>
      <svg
        className="opening-animation__wind"
        viewBox="0 0 640 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path pathLength="1" d="M78 1010 C 25 875 214 800 105 660 S 210 490 128 345 S 220 205 160 24" />
        <path pathLength="1" d="M315 1010 C 240 875 420 785 306 645 S 435 470 330 310 S 443 155 380 10" />
        <path pathLength="1" d="M548 1010 C 610 875 425 785 540 645 S 450 470 535 315 S 460 160 515 30" />
      </svg>
      <span className="opening-animation__shadow" aria-hidden="true" />
      <Image
        className="opening-animation__mascot"
        src="/images/hon-opening-mascot.webp"
        alt=""
        width={940}
        height={1056}
        sizes="(max-width: 880px) 56vw, 360px"
        loading="eager"
        unoptimized
        onLoad={() => setImageLoaded(true)}
        onError={(event) => {
          console.error("Could not load the Hon opening mascot.", event.currentTarget.currentSrc);
          finish();
        }}
        onAnimationEnd={finish}
      />
      <button ref={skipButtonRef} className="opening-animation__skip" type="button" onClick={finish}>
        スキップ
      </button>
    </div>
  );
}
