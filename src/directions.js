const directions = [
  {
    title: "Model internals",
    groups: [
      {
        title: "Geometry analysis",
        projects: [
      {
        name: "Adapter comparison",
        sentence: "Learned representation geometry.",
        year: 2023,
        venue: "IEEE TVCG",
        link: "https://arxiv.org/abs/2208.08176",
        demo: "https://adapter-comparison.ivia.ch",
        image: "/img/adapters-teaser.jpg",
        focus: "center bottom",
      },
      {
        name: "LMFingerprints",
        sentence: "Learned representation scoring.",
        year: 2022,
        venue: "Computer Graphics Forum",
        link: "https://doi.org/10.1111/cgf.14541",
        demo: "https://lmfingerprints.lingvis.io",
        image: "/img/lmfingerprints.png",
      },
        ],
      },
      {
        title: "Topology analysis",
        projects: [
      {
        name: "Explainable Mapper",
        sentence: "AI agents for explaining learned representation topology.",
        year: 2025,
        venue: "arXiv",
        link: "https://arxiv.org/abs/2507.18607",
        image: "/img/explainable-mapper.jpg",
      },
      {
        name: "TopoAlign",
        sentence: "Visual alignment between two representation topologies.",
        year: 2026,
        venue: "arXiv",
        link: "https://arxiv.org/abs/2605.25541",
        image: "/img/topoalign-teaser.jpg",
      },
        ],
      },
    ],
  },
  {
    title: "Model outputs",
    groups: [
      {
        title: "Bias analysis",
        projects: [
      {
        name: "TreeTracer",
        sentence: "Model biases through aggregated comparison.",
        year: 2026,
        venue: "arXiv",
        link: "https://arxiv.org/abs/2606.19344",
        demo: "https://treetracer.ivia.ch",
        image: "/img/treetracer-teaser.jpg",
      },
      {
        name: "Prompt comparison",
        sentence: "Model biases through representation projections.",
        year: 2023,
        venue: "IEEE VDS",
        link: "https://ieeexplore.ieee.org/document/10357717",
        demo: "https://prompt-comparison.lingvis.io",
        image: "/img/insights-text.png",
      },
        ],
      },
    ],
  },
  {
    title: "Human-AI interaction",
    groups: [
      {
        title: "Intent clarification",
        projects: [
          {
            name: "PleaSQLarify",
            sentence: "Clarifying user intent through pragmatic repair.",
            year: 2026,
            venue: "CHI",
            link: "https://arxiv.org/abs/2603.01795",
            image: "/img/papers/p01.jpg",
          },
          {
            name: "Let Me Clarify",
            sentence: "Clarifying soft language through targeted questions.",
            year: 2026,
            venue: "arXiv",
            link: "https://arxiv.org/abs/2610.20227",
            image: "/img/papers/let-me-clarify.png",
          },
        ],
      },
    ],
  },
];

function projectCard(project) {
  const row = document.createElement("article");
  row.className = "project-row";

  const split = document.createElement("div");
  split.className = "project-split";

  if (project.image) {
    const shot = document.createElement("a");
    shot.className = "card-shot";
    shot.href = project.link;
    shot.target = "_blank";
    shot.rel = "noopener";
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = `Screenshot from ${project.name}`;
    if (project.focus) image.style.objectPosition = project.focus;
    shot.append(image);
    split.append(shot);
  }

  const copy = document.createElement("div");
  copy.className = "project-copy";

  const title = document.createElement("h3");
  const paper = document.createElement("a");
  paper.href = project.link;
  paper.target = "_blank";
  paper.rel = "noopener";
  paper.textContent = project.name;
  title.append(paper);

  const sentence = document.createElement("p");
  sentence.className = "card-sentence";
  sentence.textContent = project.sentence;

  const category = document.createElement("p");
  category.className = "project-meta";
  category.textContent = project.category;

  const venue = document.createElement("p");
  venue.className = "project-meta";
  venue.textContent = `${project.year} · ${project.venue}`;

  copy.append(category, title, sentence, venue);
  if (project.demo) {
    const demo = document.createElement("a");
    demo.className = "card-demo";
    demo.href = project.demo;
    demo.target = "_blank";
    demo.rel = "noopener";
    demo.textContent = "Demo";
    copy.append(demo);
  }

  split.append(copy);
  row.append(split);
  return row;
}

function cardsFor(projects) {
  const cards = document.createElement("div");
  cards.className = "cards";
  cards.append(...projects.map(projectCard));
  return cards;
}

export function mountDirections(container) {
  const projects = directions.flatMap((direction) =>
    (direction.groups || [{ projects: direction.projects }]).flatMap((group) =>
      group.projects.map((project) => ({ ...project, category: direction.title }))
    )
  );
  const section = document.createElement("div");
  section.className = "direction";
  section.append(cardsFor(projects));
  container.replaceChildren(section);
}
