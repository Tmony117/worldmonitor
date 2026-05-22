export type Commodity =
  | "Gold"
  | "Copper"
  | "Cobalt"
  | "Lithium"
  | "Bauxite"
  | "Iron Ore"
  | "Diamonds"
  | "Rare Earths"
  | "Platinum"
  | "Uranium";

export const COMMODITY_COLORS: Record<Commodity, string> = {
  Gold: "#e0b04a",
  Copper: "#c97a3c",
  Cobalt: "#5b8def",
  Lithium: "#9b6cf2",
  Bauxite: "#d4845e",
  "Iron Ore": "#a45a3a",
  Diamonds: "#e6f0fa",
  "Rare Earths": "#7ad6a3",
  Platinum: "#c8ccd1",
  Uranium: "#7ad97a",
};

export const COMMODITIES: Commodity[] = [
  "Gold",
  "Copper",
  "Cobalt",
  "Lithium",
  "Bauxite",
  "Iron Ore",
  "Diamonds",
  "Rare Earths",
  "Platinum",
  "Uranium",
];
