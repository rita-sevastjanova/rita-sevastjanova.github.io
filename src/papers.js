import publications from "./data/publications.json";

const list = document.querySelector("#paper-list");
const filters = document.querySelector("#paper-filters");

const tags = [...new Set(publications.flatMap((paper) => paper.tags))].sort((a, b) =>
  a.localeCompare(b)
);

let active = "all";

function renderFilters() {
  const buttons = ["all", ...tags].map((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = tag === "all" ? "All" : tag;
    button.className = tag === active ? "is-active" : "";
    button.addEventListener("click", () => {
      active = tag;
      renderFilters();
      renderList();
    });
    return button;
  });
  filters.replaceChildren(...buttons);
}

function renderList() {
  const items = publications
    .filter((paper) => active === "all" || paper.tags.includes(active))
    .sort((a, b) => (b.year || 0) - (a.year || 0) || a.title.localeCompare(b.title));

  list.replaceChildren(
    ...items.map((paper) => {
      const article = document.createElement("article");
      article.className = "paper";

      if (paper.figure) {
        const shot = paper.doi ? document.createElement("a") : document.createElement("div");
        shot.className = "paper-shot";
        if (paper.doi) {
          shot.href = paper.doi;
          shot.target = "_blank";
          shot.rel = "noopener";
        }
        const image = document.createElement("img");
        image.src = paper.figure;
        image.alt = `Figure from ${paper.title}`;
        shot.append(image);
        article.append(shot);
      }

      const copy = document.createElement("div");
      copy.className = "paper-body";
      const title = document.createElement("h2");
      if (paper.doi) {
        const link = document.createElement("a");
        link.href = paper.doi;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = paper.title;
        title.append(link);
      } else {
        title.textContent = paper.title;
      }
      const authors = document.createElement("p");
      authors.className = "authors";
      authors.textContent = paper.authors;
      const venue = document.createElement("p");
      venue.className = "venue";
      venue.textContent = [paper.journal, paper.year].filter(Boolean).join(" · ");
      copy.append(title, authors, venue);

      if (paper.award) {
        const award = document.createElement("p");
        award.className = "award";
        award.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.8 13.6 7.2 21l4.8-2.4L16.8 21l-1.6-7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
        award.append(document.createTextNode(paper.award));
        copy.append(award);
      }

      article.append(copy);
      return article;
    })
  );
}

export function mountPapers() {
  renderFilters();
  renderList();
}
