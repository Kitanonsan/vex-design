"use client";

import { PortData } from "../../data-types/nodeDataTypes";

// Declare Base Node Properties
// Declare Base Size (px)
const NODE_BASE_WIDTH = 40;
const NODE_BASE_HEIGHT = 60;

// Declare Port Size

interface BaseFlowNodeProps {
  // Data
  name: string;
  displayName: string;
  imageSource: string;
  imagePosition: { x: number; y: number };
  imageZoom: number;
  ports: PortData[];

  // Optional
  selectedPortId?: string;
  requiredPortIds?: string[];
  portLabelMode?: "None" | "Hover" | "Always";
  conditionHandleId?: string;

  // Decorations
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  defaultIcon: React.ReactNode;
}
export default function BaseFlowNode() {
  return <div></div>;
}
