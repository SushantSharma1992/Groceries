import { SearchResults } from "groceries";

const results = [
  { item: { id: 1, brand: "MotherDairy", name: "Milk", weight: 500, unit: "ml" } },
  { item: { id: 2, brand: "Amul", name: "Butter", weight: 100, unit: "g" } },
  { item: { id: 3, brand: "Britannia", name: "Bread", weight: 400, unit: "g" } },
];

export const Default = () => (
  <div className="search_container" style={{ position: "static" }}>
    <SearchResults items={results} onClickAction={() => {}} />
  </div>
);
