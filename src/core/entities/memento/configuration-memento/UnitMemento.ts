export interface UnitMemento {
  readonly id: string;
  readonly name: string;
  readonly symbol: string;
  readonly derivedDimension: [string, number][];
  readonly conversionFactor: number;
  readonly isPrefixable: boolean;
}

export interface UnitRegistryMemento {
  units: UnitMemento[];
}

export interface UnitComponentMemento {
  readonly unitId: string;
  readonly prefix: string;
  readonly power: number;
}

export interface DerivedUnitMemento {
  components: UnitComponentMemento[];
}
