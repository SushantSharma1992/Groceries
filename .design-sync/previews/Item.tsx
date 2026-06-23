import { Item } from "groceries";

export const GroceryRow = () => (
  <Item editItem={() => {}} deleteItem={() => {}}>
    <div className="title_container">
      <div className="product">MotherDairy Milk 500 ml</div>
    </div>
  </Item>
);

export const LongName = () => (
  <Item editItem={() => {}} deleteItem={() => {}}>
    <div className="title_container">
      <div className="product">Amul Salted Butter 100 g</div>
    </div>
  </Item>
);
