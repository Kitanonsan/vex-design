import { Edge } from "@xyflow/react";
import { DerivedUnit } from "@/core/entities/unit/DerivedUnit";
import { UnitRegistry } from "@/core/entities/unit/UnitRegistry";

type BaseEdgeData = {
  value: number; // Edge value
  unit: DerivedUnit; // Edge Unit
  unitRegistry: UnitRegistry; // UnitRegistry contains units information (For redering KaTex)
  hasCondition: boolean; // Whether this edge contains a terminate condition
};

export type NumericFlowEdgeData = BaseEdgeData;

export type NumericFlowEdgeType = Edge<NumericFlowEdgeData, "Numeric">;

export type FlowEdgeType = NumericFlowEdgeType;
