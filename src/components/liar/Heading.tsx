"use client";

import { useEffect, useRef } from "react";

/** 새 화면의 제목. 나타날 때 초점을 받아 낭독기와 키보드가 새 화면에서 이어지게 한다. */
export function Heading({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <h2 ref={ref} tabIndex={-1} className={`font-display outline-none! ${className}`}>
      {children}
    </h2>
  );
}
