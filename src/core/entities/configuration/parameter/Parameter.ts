import { ParameterMemento } from "../../memento/configuration-memento/ParameterMemento";
import { DerivedUnit } from "../../unit/DerivedUnit";

/**
 * Entity representing physical parameter.
 * It contains name, symbol, unit
 * and its variable name for referencing in programming.
 */
export class Parameter {
  constructor(
    /** The identifier of parameter. */
    public readonly id: string,

    /** Parameter name.
     *  @example "Beam Diameter" , "Polarization"
     */
    public readonly name: string,

    /** Mathematical symbol (LaTeX style, KaTeX support)
     *  @example "D_x", "D_y"
     */
    public readonly symbol: string,

    /** Unique identifier for calculations.
     * @example "d_x", "d_y"
     */
    public readonly variableName: string,

    /** Parameter description. */
    private description: string,

    /** Unit of the parameter. */
    public readonly derivedUnit: DerivedUnit,

    /** Category. */
    public readonly group: string,
  ) {
    if (group === "") {
      this.group = "Unassigned";
    }
  }

  // -- Utilities -- //

  public updateDescription(description: string) {
    this.description = description;
  }

  public getDescription(): string {
    return this.description;
  }

  public hasUnitId(unitId: string): boolean {
    return this.derivedUnit.hasUnitId(unitId);
  }

  // -- Memento -- //

  public createMemento(): ParameterMemento {
    return {
      id: this.id,
      name: this.name,
      symbol: this.symbol,
      variableName: this.variableName,
      description: this.description,
      derivedUnit: this.derivedUnit.createMemento(),
      group: this.group,
    };
  }

  public static restore(memento: ParameterMemento) {
    return new Parameter(
      memento.id,
      memento.name,
      memento.symbol,
      memento.variableName,
      memento.description,
      DerivedUnit.restore(memento.derivedUnit),
      memento.group,
    );
  }
}
