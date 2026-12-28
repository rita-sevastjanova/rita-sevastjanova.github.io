export const milestones = [
  {
    id: "riga",
    city: "Riga",
    country: "Latvia",
    countryId: "428",
    coordinates: [24.1052, 56.9496],
    years: "2008–2011",
    title: "University of Latvia",
    detail: [{ text: "B.A. in Sinology" }],
    projects: [],
    papers: [],
  },
  {
    id: "konstanz",
    city: "Konstanz",
    country: "Germany",
    countryId: "276",
    coordinates: [9.1732, 47.6779],
    years: "2012–2023",
    title: "University of Konstanz",
    detail: [
      { phase: "bsc", text: "B.Sc. in Information Engineering" },
      { phase: "msc", text: "M.Sc. in Computer and Information Science" },
    ],
    role: {
      id: "phd",
      phase: "phd",
      text: ["Ph.D. and research associate", "Data Analysis and Visualization group"],
      thesis: {
        title: "Interactive Visual Investigation of Word Embedding Contextualizations in Large Language Models",
        href: "https://kops.uni-konstanz.de/server/api/core/bitstreams/ec6ae9e9-ae87-4ffb-a243-87b7914a19e2/content",
      },
      award: "Südwestmetall-Förderpreis for an outstanding dissertation",
    },
    projects: [
      { phase: "bsc", name: "VisArgue", years: "2013–2017", note: "Political discourse analysis, funded by the DFG.", did: "Developer. Built text-mining pipelines and web visualizations for political discourse." },
      { phase: "msc", name: "lingvis.io", years: "2017–2023", note: "Text-mining pipelines and web visualizations for text data analysis.", did: "Developer. Built text-mining pipelines and web visualizations, from discourse analysis to language-model explainability." },
      { phase: "phd", name: "Questions Visualized", years: "2017–2023", note: "Question classification and annotation, funded by the DFG.", did: "Developer. Built interactive visual analytics for annotating and classifying questions." },
      { phase: "phd", name: "Report Analysis", years: "2022–2023", note: "Evaluation reports of international organizations, funded by GIZ.", did: "Developer. Fine-tuned language models and mined evaluation reports of international organizations." },
    ],
    papers: [
      { name: "LMFingerprints", note: "Learned representation scoring." },
      { name: "Adapter comparison", note: "Learned representation geometry." },
      { name: "Prompt comparison", note: "Model biases through representation projections." },
    ],
  },
  {
    id: "zurich",
    city: "Zurich",
    country: "Switzerland",
    countryId: "756",
    coordinates: [8.5417, 47.3769],
    years: "2023–now",
    title: "ETH Zurich",
    detail: "",
    role: {
      id: "postdoc",
      phase: "postdoc",
      text: ["Postdoctoral researcher", "Interactive Visualization and Intelligence Augmentation Lab"],
    },
    projects: [
      { phase: "postdoc", name: "Elements of APN", years: "2024–2025", note: "Similarity metrics and explainable AI for comparing visual artworks, funded by ZHDK.", did: "Project lead. Applied similarity metrics and explainable AI, including saliency maps, to compare visual artworks." },
      { phase: "postdoc", name: "Personalized VA", years: "2025–now", note: "Natural language for ranking preferences, with the IVDA Lab at UZH, funded by SNF.", did: "Project lead and developer. Used natural language to elicit preferences in ranking tasks." },
      { phase: "postdoc", name: "Artefacts of the Future", years: "2025–now", note: "Shown at SNF Nostos in Athens, June 2026. Speculative medical sculptures you can talk with, with the BioEthics lab at ETH Zurich.", did: "Project lead and developer. Built the visitor conversations with each sculpture and the Ethical Aura drawn from those conversations." },
    ],
    papers: [
      { name: "LayerFlow", note: "How embedding geometries shift from layer to layer." },
      { name: "Explainable Mapper", note: "Agents for explaining representation topology." },
      { name: "TreeTracer", note: "Model biases through aggregated comparison." },
      { name: "Artefacts of the Future", note: "Talk with speculative medical sculptures." },
    ],
  },
];

function arc(start, bend, end, steps = 28) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    points.push([
      u * u * start[0] + 2 * u * t * bend[0] + t * t * end[0],
      u * u * start[1] + 2 * u * t * bend[1] + t * t * end[1],
    ]);
  }
  return points;
}

export const route = [
  ...arc([24.1052, 56.9496], [16.2, 58.6], [9.1732, 47.6779]),
  [8.5417, 47.3769],
];
