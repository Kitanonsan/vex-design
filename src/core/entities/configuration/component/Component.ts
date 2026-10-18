import { ComponentMemento } from "../../memento/configuration-memento/component-memento/ComponentMemento";
import { ComponentSignature } from "../signature/ConfigurationSignature";
import { ComputationalPort } from "./port/ComputationalPort/ComputationalPort";
import { PassivePort } from "./port/PassivePort/PassivePort";

/**
 * Represents the functional role of the component in the simulation system.
 * -*"Starter"*: Acts as a source of system parameters, and forwards system parameters to connected components.
 * -*"Transform"*: Acts as a transformer of system parameters, computes the output from input, and forwards to connected components.
 * -*"Terminator"*: Acts as an endpoint of simulation, outputs final results of the system parameters.
 */
export type ComponentType = "Starter" | "Transform" | "Terminator";

/**
 * Represents a physical object (e.g., Lens, Polarizer, Wave plate) in a physical system.
 */
export abstract class Component {
  public abstract readonly componentType: ComponentType;
  /** Name showing on a component.*/
  protected displayName: string = "";
  /** Image path.*/
  protected imageSource: string = "";
  /** Rendering position. */
  protected imagePosition: { x: number; y: number } = { x: 50, y: 50 };
  /** Rendering zooming. */
  protected imageZoom: number = 1;

  constructor(
    public readonly id: string,
    public readonly name: string,
  ) {
    this.displayName = name;
  }

  // --- Setter --- //
  public updateDisplayName(displayName: string): void {
    this.displayName = displayName;
  }

  public updateImageSource(imageSource: string): void {
    this.imageSource = imageSource;
  }

  public updateImagePosition(position: { x: number; y: number }): void {
    this.imagePosition = position;
  }

  public updateImageZoom(zoom: number): void {
    this.imageZoom = zoom;
  }

  // --- Getter --- //

  public getDisplayName(): string {
    return this.displayName;
  }

  public getImageSource(): string {
    return this.imageSource;
  }

  public getImagePosition(): { x: number; y: number } {
    return this.imagePosition;
  }

  public getImageZoom(): number {
    return this.imageZoom;
  }

  public abstract getPort(
    portId: string,
  ): PassivePort | ComputationalPort | undefined;

  public abstract getPorts(): (PassivePort | ComputationalPort)[];

  // --- Utilities --- //

  public abstract getSourceHandles(): Set<string>;

  public abstract getTargetHandles(): Set<string>;

  public abstract getSignature(): ComponentSignature;

  // -- Memento --- //

  public abstract createMemento(): ComponentMemento;
}
