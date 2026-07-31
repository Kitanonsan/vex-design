import { Position } from "@/shared/types/position";
import { Port } from "../Port";

/**
 * A port performing computations with data, before passing to another component.
 */
export abstract class ComputationalPort extends Port {
  public abstract readonly type: "Input" | "Output" | "Bidirectional";
  public readonly kind = "Computational";
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
  }
}
