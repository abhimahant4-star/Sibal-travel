"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

/** Appears after a screen of scrolling, above the contact buttons. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const check = () => setShown(scrollY > innerHeight);
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);
  if (!shown) return null;
  return (
    <button type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0 })}
      className="no-print fixed right-4 bottom-20 z-30 grid size-11 place-items-center rounded-full border border-line bg-white text-brand shadow-lift transition-colors hover:bg-mint lg:right-7.5 lg:bottom-41">
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
