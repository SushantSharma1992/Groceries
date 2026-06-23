import { Button } from "groceries";

export const Primary = () => (
  <div style={{ width: 280 }}>
    <Button onClick={() => alert("clicked")}>Add to cart</Button>
  </div>
);

export const LongLabel = () => (
  <div style={{ width: 280 }}>
    <Button onClick={() => {}}>Save grocery list</Button>
  </div>
);
