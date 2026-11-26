const directions = [
  {
    title: "Model internals",
    groups: [
      {
        title: "Geometry analysis",
        projects: [
      {
        name: "Adapter comparison",
        year: 2023,
        venue: "IEEE TVCG",
        link: "https://arxiv.org/abs/2208.08176",
        demo: "https://adapter-comparison.ivia.ch",
        image: "/img/adapters-teaser.jpg",
      },
      {
        name: "LMFingerprints",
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
        year: 2025,
        venue: "arXiv",
        link: "https://arxiv.org/abs/2507.18607",
        image: "/img/explainable-mapper.jpg",
      },
      {
        name: "TopoAlign",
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
        year: 2026,
        venue: "arXiv",
        link: "https://arxiv.org/abs/2606.19344",
        demo: "https://treetracer.ivia.ch",
        image: "/img/treetracer-teaser.jpg",
      },
      {
        name: "Prompt comparison",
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
            year: 2026,
            venue: "CHI",
            link: "https://arxiv.org/abs/2603.01795",
            image: "/img/papers/p01.jpg",
          },
          {
            name: "Let Me Clarify",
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
  const card = document.createElement("article");
  card.className = "card";

  if (project.image) {
    const shot = document.createElement("a");
    shot.className = "card-shot";
    shot.href = project.link;
    shot.target = "_blank";
    shot.rel = "noopener";
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = `Screenshot from ${project.name}`;
    shot.append(image);
    card.append(shot);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const category = document.createElement("p");
  category.className = "card-category";
  category.textContent = project.category;

  const title = document.createElement("h3");
  const paper = document.createElement("a");
  paper.href = project.link;
  paper.target = "_blank";
  paper.rel = "noopener";
  paper.textContent = project.name;
  title.append(paper);

  const meta = document.createElement("p");
  meta.className = "kicker";
  meta.textContent = `${project.year} · ${project.venue}`;

  body.append(category, title, meta);
  card.append(body);
  if (project.demo) {
    const demo = document.createElement("a");
    demo.className = "card-demo";
    demo.href = project.demo;
    demo.target = "_blank";
    demo.rel = "noopener";
    demo.textContent = "Demo";
    card.append(demo);
  }

  return card;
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
