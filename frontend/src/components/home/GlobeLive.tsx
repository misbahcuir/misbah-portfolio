"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Globe from "@/components/home/Globe";

// three.js loads only in the browser and only for this card; a browser without WebGL keeps the 2D globe.
const ThreeGlobe = dynamic(() => import("@/components/home/ThreeGlobe"), {
  ssr: false,
  loading: () => <Globe className="absolute inset-3" />,
});

export default function GlobeLive({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  return failed ? <Globe className={className} /> : <ThreeGlobe className={className} onFail={onFail} />;
}
