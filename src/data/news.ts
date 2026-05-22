export type NewsArticle = {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  country: string;
  commodity: string;
  summary: string[]; // AI-generated bullets
  videoThumb: string;
  durationSec: number;
  proOnly: boolean;
};

const thumb = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=640&q=70`;

export const NEWS: NewsArticle[] = [
  {
    id: "n1",
    title: "DRC raises cobalt export quotas as battery demand cools",
    source: "Reuters Africa",
    publishedAt: "2h ago",
    country: "DRC",
    commodity: "Cobalt",
    summary: [
      "Kinshasa lifts Q4 export cap by 18% to support state revenues.",
      "Glencore and CMOC operations expected to absorb most of the increase.",
      "Analysts warn LME cobalt could test $28/lb if Indonesian supply holds.",
    ],
    videoThumb: thumb("photo-1518709268805-4e9042af2176"),
    durationSec: 142,
    proOnly: false,
  },
  {
    id: "n2",
    title: "Simandou first ore: Rio Tinto confirms 2026 shipment window",
    source: "Mining Weekly",
    publishedAt: "5h ago",
    country: "Guinea",
    commodity: "Iron Ore",
    summary: [
      "650 km trans-Guinean rail 92% complete; port works on schedule.",
      "Initial 60 Mtpa ramp targets premium 65% Fe market in Asia.",
      "Project could reshape seaborne iron ore price discovery by 2027.",
    ],
    videoThumb: thumb("photo-1581094271901-8022df4466f9"),
    durationSec: 218,
    proOnly: false,
  },
  {
    id: "n3",
    title: "Zambia copper output up 11% YoY on Kansanshi expansion",
    source: "Bloomberg",
    publishedAt: "8h ago",
    country: "Zambia",
    commodity: "Copper",
    summary: [
      "First Quantum's S3 expansion adds 25 ktpa of cathode capacity.",
      "Lusaka tracking ahead of 1 Mt 2026 production target.",
      "Tax stability framework expected to be signed in Q1.",
    ],
    videoThumb: thumb("photo-1605792657660-596af9009e82"),
    durationSec: 95,
    proOnly: false,
  },
  {
    id: "n4",
    title: "Zimbabwe lithium concentrate exports doubled in H2",
    source: "African Business",
    publishedAt: "12h ago",
    country: "Zimbabwe",
    commodity: "Lithium",
    summary: [
      "Sinomine and Huayou ramp Bikita and Arcadia to nameplate.",
      "Local-beneficiation rule pushes investment in sulphate plants.",
      "Spodumene 6% concentrate FOB Harare now indexed weekly.",
    ],
    videoThumb: thumb("photo-1582139329536-e7284fece509"),
    durationSec: 176,
    proOnly: true,
  },
  {
    id: "n5",
    title: "Ghana gold royalty review draws muted producer response",
    source: "Reuters",
    publishedAt: "1d ago",
    country: "Ghana",
    commodity: "Gold",
    summary: [
      "Government floats sliding-scale royalty pegged to bullion price.",
      "Newmont and Gold Fields signal openness pending fiscal clarity.",
      "Chamber of Mines requests phased implementation through 2027.",
    ],
    videoThumb: thumb("photo-1610375461246-83df859d849d"),
    durationSec: 132,
    proOnly: false,
  },
  {
    id: "n6",
    title: "Namibia uranium: Husab targets record annual throughput",
    source: "Mining.com",
    publishedAt: "1d ago",
    country: "Namibia",
    commodity: "Uranium",
    summary: [
      "Process plant debottlenecking lifts recovery to 88%.",
      "Long-term contract book covered through 2029.",
      "Spot U3O8 holding above $80/lb supports cash margins.",
    ],
    videoThumb: thumb("photo-1518306727298-4c17e1bf6948"),
    durationSec: 109,
    proOnly: true,
  },
  {
    id: "n7",
    title: "South Africa PGM basket lifts on tighter Russian flows",
    source: "S&P Global",
    publishedAt: "2d ago",
    country: "South Africa",
    commodity: "Platinum",
    summary: [
      "Palladium-platinum spread narrows to 18-month low.",
      "Anglo and Sibanye guide flat 2026 production.",
      "Eskom load curtailment remains the swing variable.",
    ],
    videoThumb: thumb("photo-1473163928189-364b2c4e1135"),
    durationSec: 188,
    proOnly: false,
  },
  {
    id: "n8",
    title: "Botswana diamond sales recover from Q2 trough",
    source: "Rapaport",
    publishedAt: "2d ago",
    country: "Botswana",
    commodity: "Diamonds",
    summary: [
      "De Beers sight 9 totals $420M, up 22% sequentially.",
      "Indian polished demand returning ahead of festive season.",
      "Lab-grown share of bridal flat at 48% in the US.",
    ],
    videoThumb: thumb("photo-1605108721901-65b6a7c43da4"),
    durationSec: 121,
    proOnly: false,
  },
  {
    id: "n9",
    title: "Mali resumes Loulo-Gounkoto operations after agreement",
    source: "Financial Times",
    publishedAt: "3d ago",
    country: "Mali",
    commodity: "Gold",
    summary: [
      "Barrick and Bamako settle revised fiscal terms.",
      "Mine restart phased over six weeks.",
      "Sets precedent for other Sahel-region operators.",
    ],
    videoThumb: thumb("photo-1604079628040-94301bb21b91"),
    durationSec: 165,
    proOnly: true,
  },
];
