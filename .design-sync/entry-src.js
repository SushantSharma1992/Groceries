// Barrel entry for design-sync: the 10 decoupled, prop-driven components.
// buildCmd (see config.json) pre-bundles this to plain-JS ESM with react
// external, so the converter's esbuild pass never has to parse JSX-in-.js.
export { default as Button } from "../src/Components/Button.js";
export { default as Adder } from "../src/Components/Adder.js";
export { default as Subtractor } from "../src/Components/Subtractor.js";
export { default as ItemQuantityChanger } from "../src/Components/ItemQuantityChanger.js";
export { default as Delete } from "../src/Components/Delete.js";
export { default as Item } from "../src/Components/Item.js";
export { default as Rates } from "../src/Components/Rates.js";
export { default as RatesList } from "../src/Components/RatesList.js";
export { default as OptionItem } from "../src/Components/OptionItem.js";
export { default as SearchResults } from "../src/Components/SearchResults.js";
