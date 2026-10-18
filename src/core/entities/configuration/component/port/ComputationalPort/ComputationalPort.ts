import { Position } from "@/shared/types/position";
import { Port } from "../Port";

/**
 * Represents a computational connection interface.
 * A computational port has the capability to perform computations on the system parameters.
 */
export abstract class ComputationalPort extends Port {
  public abstract readonly type: "Input" | "Output" | "Bidirectional";
  public readonly kind = "Computational";
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
  }
}
