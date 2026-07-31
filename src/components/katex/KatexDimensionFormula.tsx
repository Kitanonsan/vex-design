"use client";
import { DimensionRegistry } from "@/core/entities/dimension/DimensionRegistry";
import React from "react";
import KatexCore from "./KatexCore";

export function createKatexDimensionFormula(
  derivedDimension: Map<string, number>,
  dimensionRegistry: DimensionRegistry,
) {
  if (derivedDimension.size === 0) {
    return "\\text{Dimensionless}";
  }
  const dimensionSortIndex = dimensionRegistry.getDimensions();
  return Array.from(derivedDimension.entries())
    .sort(
      ([d1, exp1], [d2, exp2]) =>
        dimensionSortIndex.findIndex((dimension) => dimension.id === d1) -
        dimensionSortIndex.findIndex((dimension) => dimension.id === d2),
    )
    .map(
      ([dimensionId, exponent]) =>
        `{${dimensionRegistry.get(dimensionId)?.symbol ?? "Symbol not found"}}^{${exponent}}`,
    )
    .join("\\,");
}

export default function KatexDimensionFormula({
  dimensionFormula,
  className,
  isValid,
  option,
}: {
  dimensionFormula: string;
  className?: string;
  isValid?: (valid: boolean) => void;
  option?: { renderParagraph: boolean; className: string };
}) {
  return (
    <KatexCore
      text={dimensionFormula}
      className={className ? className : ""}
      isValid={isValid}
      option={option}
    />
  );
}
