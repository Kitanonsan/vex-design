export interface DimensionMemento {
  readonly id: string;
  readonly name: string;
  readonly symbol: string;
}

export interface DimensionRegistryMemento {
  dimensions: DimensionMemento[];
}
