"use client";

import dynamic from "next/dynamic";

// Each scene and three.js itself load in the browser, only on the page that shows them.
export const Books = dynamic(() => import("./Books"), { ssr: false });
export const Briefcase = dynamic(() => import("./Briefcase"), { ssr: false });
export const Layers = dynamic(() => import("./Layers"), { ssr: false });
export const Chess = dynamic(() => import("./Chess"), { ssr: false });
export const Table = dynamic(() => import("./Table"), { ssr: false });
export const March = dynamic(() => import("./March"), { ssr: false });
export const Promotion = dynamic(() => import("./Promotion"), { ssr: false });
export const Trophy = dynamic(() => import("./Trophy"), { ssr: false });
export const Plane = dynamic(() => import("./Plane"), { ssr: false });
