"use client";
import React, { useEffect, useState } from "react";
import KatexCore from "./KatexCore";

export function createKatexSymbol(
  base: string,
  subscript: string,
  superscript: string,
): string {
  if (base.length === 0) {
    return "";
  }
  let symbol = `{${base}}`;
  if (subscript) {
    symbol += `_{${subscript}}`;
  }
  if (superscript) {
    symbol += `^{${superscript}}`;
  }
  return symbol;
}

export default function KatexSymbol({
  symbol,
  className,
  isValid,
  option,
}: {
  symbol: string;
  className?: string;
  isValid?: (valid: boolean) => void;
  option?: { renderParagraph: boolean; className: string };
}) {
  return (
    <KatexCore
      text={symbol}
      className={className ? className : ""}
      isValid={isValid}
      option={option}
    />
  );
}
