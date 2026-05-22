import type { Commodity } from "./commodities";

export type MineralSite = {
  id: string;
  name: string;
  country: string;
  commodity: Commodity;
  lat: number;
  lng: number;
  operator: string;
  reservesT: string; // human readable
  grade: string;
  status: "Producing" | "Development" | "Exploration" | "Care & Maintenance";
  priceTrend: number[]; // mocked sparkline
};

const trend = (base: number) =>
  Array.from({ length: 14 }, (_, i) =>
    Math.round(base * (1 + Math.sin(i / 2 + base) * 0.08 + (i / 14) * 0.05) * 100) / 100,
  );

export const SITES: MineralSite[] = [
  { id: "s1", name: "Kamoa-Kakula", country: "DRC", commodity: "Copper", lat: -10.74, lng: 25.42, operator: "Ivanhoe Mines", reservesT: "43.5 Mt", grade: "2.56% Cu", status: "Producing", priceTrend: trend(8.4) },
  { id: "s2", name: "Mutanda", country: "DRC", commodity: "Cobalt", lat: -10.68, lng: 25.99, operator: "Glencore", reservesT: "27 Mt", grade: "0.62% Co", status: "Producing", priceTrend: trend(33) },
  { id: "s3", name: "Tenke Fungurume", country: "DRC", commodity: "Copper", lat: -10.59, lng: 26.18, operator: "CMOC", reservesT: "120 Mt", grade: "2.9% Cu", status: "Producing", priceTrend: trend(8.5) },
  { id: "s4", name: "Kansanshi", country: "Zambia", commodity: "Copper", lat: -12.1, lng: 26.43, operator: "First Quantum", reservesT: "60 Mt", grade: "0.78% Cu", status: "Producing", priceTrend: trend(8.6) },
  { id: "s5", name: "Lumwana", country: "Zambia", commodity: "Copper", lat: -12.13, lng: 25.85, operator: "Barrick", reservesT: "30 Mt", grade: "0.62% Cu", status: "Producing", priceTrend: trend(8.3) },
  { id: "s6", name: "South Deep", country: "South Africa", commodity: "Gold", lat: -26.42, lng: 27.67, operator: "Gold Fields", reservesT: "30 Moz", grade: "5.5 g/t", status: "Producing", priceTrend: trend(2380) },
  { id: "s7", name: "Mponeng", country: "South Africa", commodity: "Gold", lat: -26.43, lng: 27.39, operator: "Harmony", reservesT: "12 Moz", grade: "8.1 g/t", status: "Producing", priceTrend: trend(2390) },
  { id: "s8", name: "Mogalakwena", country: "South Africa", commodity: "Platinum", lat: -24.16, lng: 28.97, operator: "Anglo American", reservesT: "246 Moz PGM", grade: "3.0 g/t", status: "Producing", priceTrend: trend(960) },
  { id: "s9", name: "Tarkwa", country: "Ghana", commodity: "Gold", lat: 5.3, lng: -1.99, operator: "Gold Fields", reservesT: "6.1 Moz", grade: "1.3 g/t", status: "Producing", priceTrend: trend(2410) },
  { id: "s10", name: "Ahafo", country: "Ghana", commodity: "Gold", lat: 7.0, lng: -2.36, operator: "Newmont", reservesT: "8.4 Moz", grade: "2.0 g/t", status: "Producing", priceTrend: trend(2395) },
  { id: "s11", name: "Loulo-Gounkoto", country: "Mali", commodity: "Gold", lat: 13.18, lng: -11.41, operator: "Barrick", reservesT: "9.7 Moz", grade: "4.1 g/t", status: "Care & Maintenance", priceTrend: trend(2400) },
  { id: "s12", name: "Sadiola", country: "Mali", commodity: "Gold", lat: 13.99, lng: -11.65, operator: "Allied Gold", reservesT: "3.2 Moz", grade: "1.5 g/t", status: "Development", priceTrend: trend(2370) },
  { id: "s13", name: "Husab", country: "Namibia", commodity: "Uranium", lat: -22.59, lng: 15.04, operator: "Swakop / CGN", reservesT: "280 Mlb U3O8", grade: "385 ppm", status: "Producing", priceTrend: trend(86) },
  { id: "s14", name: "Rössing", country: "Namibia", commodity: "Uranium", lat: -22.48, lng: 15.05, operator: "CNUC", reservesT: "150 Mlb U3O8", grade: "300 ppm", status: "Producing", priceTrend: trend(84) },
  { id: "s15", name: "Simandou", country: "Guinea", commodity: "Iron Ore", lat: 8.55, lng: -8.91, operator: "Rio Tinto / Winning", reservesT: "2.4 Bt", grade: "65% Fe", status: "Development", priceTrend: trend(118) },
  { id: "s16", name: "Sangaredi", country: "Guinea", commodity: "Bauxite", lat: 11.12, lng: -13.86, operator: "CBG", reservesT: "200 Mt", grade: "55% Al2O3", status: "Producing", priceTrend: trend(58) },
  { id: "s17", name: "Boké Bauxite", country: "Guinea", commodity: "Bauxite", lat: 10.93, lng: -14.29, operator: "SMB", reservesT: "350 Mt", grade: "50% Al2O3", status: "Producing", priceTrend: trend(60) },
  { id: "s18", name: "Bikita", country: "Zimbabwe", commodity: "Lithium", lat: -20.08, lng: 31.59, operator: "Sinomine", reservesT: "11 Mt", grade: "1.4% Li2O", status: "Producing", priceTrend: trend(14) },
  { id: "s19", name: "Arcadia", country: "Zimbabwe", commodity: "Lithium", lat: -17.79, lng: 31.21, operator: "Huayou Cobalt", reservesT: "73 Mt", grade: "1.06% Li2O", status: "Producing", priceTrend: trend(13.5) },
  { id: "s20", name: "Bulyanhulu", country: "Tanzania", commodity: "Gold", lat: -3.27, lng: 32.46, operator: "Barrick", reservesT: "5.7 Moz", grade: "9.6 g/t", status: "Producing", priceTrend: trend(2385) },
  { id: "s21", name: "North Mara", country: "Tanzania", commodity: "Gold", lat: -1.46, lng: 34.55, operator: "Barrick", reservesT: "4.0 Moz", grade: "3.4 g/t", status: "Producing", priceTrend: trend(2380) },
  { id: "s22", name: "Jwaneng", country: "Botswana", commodity: "Diamonds", lat: -24.6, lng: 24.73, operator: "Debswana", reservesT: "166 Mct", grade: "125 cpht", status: "Producing", priceTrend: trend(132) },
  { id: "s23", name: "Orapa", country: "Botswana", commodity: "Diamonds", lat: -21.31, lng: 25.37, operator: "Debswana", reservesT: "240 Mct", grade: "95 cpht", status: "Producing", priceTrend: trend(128) },
  { id: "s24", name: "Steenkampskraal", country: "South Africa", commodity: "Rare Earths", lat: -31.21, lng: 18.74, operator: "SKR Mining", reservesT: "0.6 Mt", grade: "14.4% REO", status: "Development", priceTrend: trend(76) },
  { id: "s25", name: "Songwe Hill", country: "Malawi", commodity: "Rare Earths", lat: -15.4, lng: 35.55, operator: "Mkango Resources", reservesT: "21 Mt", grade: "1.5% REO", status: "Exploration", priceTrend: trend(74) },
];
