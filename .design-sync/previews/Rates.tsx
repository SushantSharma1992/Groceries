import { Rates } from "groceries";

const milk = {
  brand: "MotherDairy",
  name: "Milk",
  weight: 500,
  unit: "ml",
  rates: [
    { quantity: 1, price: 50 },
    { quantity: 6, price: 40 },
    { quantity: 12, price: 30 },
  ],
};

export const SingleUnit = () => (
  <Rates item={{ ...milk, purchaseQuantity: 1 }} quantity={1} />
);

export const BulkTier = () => (
  <Rates item={{ ...milk, purchaseQuantity: 6 }} quantity={6} />
);
