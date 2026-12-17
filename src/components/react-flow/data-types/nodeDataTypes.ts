import { Node } from "@xyflow/react";

// Convert Port entity to PortData used in ReactFlow
export type PortData = {
  id: string;
  name: string;
  position: "Top" | "Bottom" | "Left" | "Right";
  type: "Input" | "Output" | "Bidirectional";
  sourceHandle?: string;
  targetHandle?: string;
};

// Base props for all node data types in ReactFlow.
export type BaseNodeData = {
  name: string;
  displayName: string;
  imageSource: string;
  imagePosition: { x: number; y: number };
  imageZoom: number;
  ports: PortData[];

  // Optional
  selectedPortId?: string; // if not undefined, highlight current selected port.
  requiredPortIds?: string[]; // if not undefined, highlight ports required by current selected port.
  portLabelMode?: "None" | "Hover" | "Always"; // Display port name label options
  conditionHandleId?: string; // if not undefined, Show conditional mark on the handle.
};

// Custom node data type defines.
export type StarterFlowNodeData = BaseNodeData;
export type TransformFlowNodeData = BaseNodeData;
export type TerminatorFlowNodeData = BaseNodeData;

// Declare ReactFlow node type definitions.
export type StarterFlowNode = Node<StarterFlowNodeData, "Starter">;
export type TransformFlowNode = Node<TransformFlowNodeData, "Transform">;
export type TerminatorFlowNode = Node<TerminatorFlowNodeData, "Terminator">;

// Declare ReactFlow union type for all node type
export type FlowNode = StarterFlowNode | TransformFlowNode | TerminatorFlowNode;
