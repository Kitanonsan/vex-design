"use client";
import React, { useEffect, useRef } from "react";

export default function KatexCore({
  text,
  className,
  isValid,
  option,
}: {
  text: string;
  className: string;
  isValid?: (valid: boolean) => void;
  option?: { renderParagraph: boolean; className: string };
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (!text.trim()) {
      ref.current.innerHTML = "";
      isValid?.(false);
      return;
    }
    try {
      const katex = require("katex");
      katex.render(text, ref.current, {
        throwOnError: true,
        displayMode: false,
      });
      isValid?.(true);
    } catch {
      ref.current.innerHTML = "<span></span>";
      isValid?.(false);
    }
  }, [text]);

  return option ? (
    option.renderParagraph ? (
      <p className={`group ${option.className}`}>
        <span
          ref={ref}
          className={`
      block w-full overflow-x-auto overflow-y-hidden
      [&::-webkit-scrollbar]:h-0
      [&::-webkit-scrollbar-thumb]:bg-transparent
      group-hover:[&::-webkit-scrollbar]:h-1.5
      group-hover:[&::-webkit-scrollbar-thumb]:bg-black/40
      group-hover:[&::-webkit-scrollbar-thumb]:rounded-full
      ${className}
    `}
        />
      </p>
    ) : (
      <p></p>
    )
  ) : (
    <span
      ref={ref}
      className={`
    block w-full overflow-x-auto overflow-y-hidden
    [&::-webkit-scrollbar]:hidden
    hover:[&::-webkit-scrollbar]:block
    hover:[&::-webkit-scrollbar]:h-1.5
    hover:[&::-webkit-scrollbar-thumb]:bg-black/40
    hover:[&::-webkit-scrollbar-thumb]:rounded-full
    ${className}
    `}
    />
  );
}
