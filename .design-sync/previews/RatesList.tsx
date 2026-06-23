import { RatesList } from "groceries";

export const Default = () => (
  <RatesList
    item={{
      brand: "MotherDairy",
      name: "Milk",
      weight: 500,
      unit: "ml",
      rates: [
        { quantity: 1, price: 50 },
        { quantity: 6, price: 40 },
        { quantity: 12, price: 30 },
      ],
    }}
  />
);
