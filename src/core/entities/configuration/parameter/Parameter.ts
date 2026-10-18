import { ParameterMemento } from "../../memento/configuration-memento/ParameterMemento";
import { DerivedUnit } from "../../unit/DerivedUnit";

/**
 * Represents a property in the physical system, represented as constants or variables (e.g., Beam diameter, Polarization).
 * Can be defined in **Configuration** as a *System Parameter* (a parameter to be calculated during simulation to yield the final results)
 * or defined in **Component** as a *Local Parameter* (a local parameter which differs in each component and can be referenced during calculation).
 */
export class Parameter {
  constructor(
    /**
     * Unique identifier of the parameter (UUID v4).
     * @example "4043a3be-106b-4cb0-8025-e12379f1f516"
     */
    public readonly id: string,

    /**
     * Human-readable parameter name.
     * @example "Beam Diameter" , "Polarization"
     */
    public readonly name: string,

    /**
     * Latex string representing its parameter symbol.
     * @example "D_x", "D_y"
     */
    public readonly symbol: string,

    /**
     * Unique identifier of the parameter used in calculating.
     * @example "d_x", "d_y"
     */
    public readonly variableName: string,

    /**
     * Description of the parameter.
     */
    private description: string,

    /**
     * Unit of the parameter.
     */
    public readonly derivedUnit: DerivedUnit,

    /**
     * Category of the parameter.
     */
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
