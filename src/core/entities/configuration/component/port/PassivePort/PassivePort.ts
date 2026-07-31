import { Position } from "@/shared/types/position";
import { Port } from "../Port";

/**
 * A port with no interations with passing data.
 * Performing only receiving or sending data.
 */
export abstract class PassivePort extends Port {
  public abstract readonly type: "Input" | "Output";
  public readonly kind = "Passive";
  constructor(id: string, name: string, position: Position) {
    super(id, name, position);
  }
}
