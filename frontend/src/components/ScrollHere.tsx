"use client";

import { useEffect } from "react";

/** Brings a section into view when the address names it. Needed where the section arrives after the page has opened. */
export default function ScrollHere({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    // After the router's own scrolling, which ran while only the placeholder was there.
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
    return () => clearTimeout(timer);
  }, [id]);
  return null;
}
