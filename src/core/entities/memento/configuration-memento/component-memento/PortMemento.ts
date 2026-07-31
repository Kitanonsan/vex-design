interface BasePortMemento {
  readonly id: string;
  readonly name: string;
  readonly type: "Input" | "Output" | "Bidirectional";
  readonly kind: "Passive" | "Computational";
  readonly position: "Top" | "Bottom" | "Left" | "Right";
}

interface PassivePortMemento extends BasePortMemento {
  readonly kind: "Passive";
}

export interface PassiveInputPortMemento extends PassivePortMemento {
  readonly type: "Input";
  readonly targetHandle: string;
}

export interface PassiveOutputPortMemento extends PassivePortMemento {
  readonly type: "Output";
  readonly sourceHandle: string;
}

interface ComputationalPortMemento extends BasePortMemento {
  readonly kind: "Computational";
}

export interface ComputationalInputPortMemento extends ComputationalPortMemento {
  readonly type: "Input";
  readonly targetHandle: string;
  readonly variableName: string;
}

interface ExpressionPortMemento extends ComputationalPortMemento {
  readonly type: "Output" | "Bidirectional";
  readonly requiredPortIds: string[];
  readonly portRequirementMode: "Trigger" | "All" | "Any";
  readonly defaultExpression: [string, string][];
  readonly conditionalExpression: [string, [string, string][]][];
}

export interface ComputationalOutputPortMemento extends ExpressionPortMemento {
  readonly type: "Output";
  readonly sourceHandle: string;
}

export interface ComputationalBidirectionalPortMemento extends ExpressionPortMemento {
  readonly type: "Bidirectional";
  readonly sourceHandle: string;
  readonly targetHandle: string;
  readonly variableName: string;
}

export type PortMemento =
  | PassiveInputPortMemento
  | PassiveOutputPortMemento
  | ComputationalInputPortMemento
  | ComputationalOutputPortMemento
  | ComputationalBidirectionalPortMemento;

export type PassiveMemento = PassiveInputPortMemento | PassiveOutputPortMemento;

export type ComputationalMemento =
  | ComputationalInputPortMemento
  | ComputationalOutputPortMemento
  | ComputationalBidirectionalPortMemento;

export interface PassivePortRegistryMemento {
  readonly ports: (PassiveInputPortMemento | PassiveOutputPortMemento)[];
}

export interface ComputationalPortRegistryMemento {
  readonly ports: (
    | ComputationalInputPortMemento
    | ComputationalOutputPortMemento
    | ComputationalBidirectionalPortMemento
  )[];
}
