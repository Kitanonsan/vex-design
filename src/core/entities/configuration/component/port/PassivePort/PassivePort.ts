import { Position } from "@/shared/types/position";
import { Port } from "../Port";

/**
 * Represents a passive connection interface.
 * A PassivePort is responsible only for passing system parameters through without modification.
 */
export abstract class PassivePort extends Port {
  public abstract readonly type: "Input" | "Output";
  public readonly kind = "Passive";
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
  }
}
