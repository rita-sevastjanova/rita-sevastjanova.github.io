import { projects } from "./data/projects.js";

export function mountFeatured(container) {
  const cards = projects
    .filter((project) => project.featured && project.image)
    .map((project) => {
      const card = document.createElement("article");
      card.className = "card";

      const shot = document.createElement("a");
      shot.className = "card-shot";
      shot.href = project.link;
      shot.target = "_blank";
      shot.rel = "noopener";
      shot.title = project.name;
      const image = document.createElement("img");
      image.src = project.image;
      image.alt = `Teaser figure for ${project.name}`;
      shot.append(image);

      const body = document.createElement("div");
      body.className = "card-body";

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

      body.append(title, meta);
      if (project.demo) {
        const demo = document.createElement("a");
        demo.className = "card-demo";
        demo.href = project.demo;
        demo.target = "_blank";
        demo.rel = "noopener";
        demo.textContent = "Demo";
        body.append(demo);
      }

      card.append(shot, body);
      return card;
    });

  container.replaceChildren(...cards);
}
