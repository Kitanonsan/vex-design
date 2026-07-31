import { DerivedUnit } from "../../unit/DerivedUnit";
import { Quantity } from "../../unit/Quantity";
import { DerivedUnitMemento } from "./UnitMemento";

export interface QuantityMemento {
  value: number;
  unit: DerivedUnitMemento;
}

export const QuantityMemento = {
  create(quantity: Quantity): QuantityMemento {
    return {
      value: quantity.value,
      unit: quantity.unit.createMemento(),
    };
  },

  restore(memento: QuantityMemento): Quantity {
    return {
      value: memento.value,
      unit: DerivedUnit.restore(memento.unit),
    };
  },
};
