"use client";
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
} from "@xyflow/react";

import { NumericFlowEdgeType } from "../../data-types/edgeDataTypes";
import KatexUnit from "@/components/katex/KatexUnit";

export function NumericFlowEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<NumericFlowEdgeType>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{
          stroke: "#2b2b2b",
          strokeWidth: 2,
          strokeDasharray: "6 4",
          animation: "edge-dashdraw 0.5s linear infinite",
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan bg-white px-2 py-1 rounded-lg flex flex-col items-center gap-0.5 text-[11px] text-[var(--color-black)]"
        >
          {data?.unit && (
            <div className="flex items-center gap-1">
              <span>{data.value}</span>
              <KatexUnit unit={data.unit} unitRegistry={data.unitRegistry} />
            </div>
          )}

          {data?.hasCondition && (
            <span
              className="text-[8px] font-bold uppercase tracking-wider leading-none"
              style={{
                color: "#ff3200",
              }}
            >
              Condition
            </span>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
