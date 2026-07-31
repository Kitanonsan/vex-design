"use client";
import React from "react";
import KatexCore from "./KatexCore";
import { DerivedUnit } from "@/core/entities/unit/DerivedUnit";
import { UnitRegistry } from "@/core/entities/unit/UnitRegistry";

function toKatexUnit(unit: DerivedUnit, unitRegistry: UnitRegistry): string {
  if (unit.length() === 0) {
    return "";
  }

  const numerator: string[] = [];
  const denominator: string[] = [];

  for (const { unitId, prefix, power } of unit.getUnitComponents()) {
    const unitSymbol = unitRegistry.get(unitId)?.symbol;
    if (!unitSymbol) {
      continue;
    }
    const baseUnit = `${prefix}${unitSymbol}`;
    if (power > 0) {
      numerator.push(power === 1 ? baseUnit : `${baseUnit}^{${power}}`);
    } else {
      const abs = Math.abs(power);
      denominator.push(abs === 1 ? baseUnit : `${baseUnit}^{${abs}}`);
    }
  }

  if (denominator.length === 0) return numerator.join("\\,");
  const numeratorString = numerator.length === 0 ? "1" : numerator.join("\\,");
  return `${numeratorString}\\,/\\,${denominator.join("\\,")}`;
}

export default function KatexUnit({
  unit,
  unitRegistry,
  className,
  isValid,
  option,
}: {
  unit: DerivedUnit;
  unitRegistry: UnitRegistry;
  className?: string;
  isValid?: (valid: boolean) => void;
  option?: { renderParagraph: boolean; className: string };
}) {
  return (
    <KatexCore
      text={toKatexUnit(unit, unitRegistry)}
      className={className ? className : ""}
      isValid={isValid}
      option={option}
    />
  );
}
