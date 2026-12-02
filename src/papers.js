import publications from "./data/publications.json";

const list = document.querySelector("#paper-list");
const filters = document.querySelector("#paper-filters");

const tags = [...new Set(publications.flatMap((paper) => paper.tags))].sort((a, b) =>
  a.localeCompare(b)
);

const acronyms = { ai: "AI", nlp: "NLP" };

let active = "all";

function filterLabel(tag) {
  return tag.split(/\s+/).map((word) => {
    const lower = word.toLowerCase();
    if (acronyms[lower]) return acronyms[lower];
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(" ");
}

function renderFilters() {
  const buttons = ["all", ...tags].map((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = filterLabel(tag);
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

function paperCard(paper) {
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
  venue.textContent = [paper.year, paper.journal].filter(Boolean).join(" · ");
  const meta = document.createElement("div");
  meta.className = "paper-meta";
  meta.append(venue);

  if (paper.award) {
    const award = document.createElement("p");
    award.className = "award";
    award.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.8 13.6 7.2 21l4.8-2.4L16.8 21l-1.6-7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
    award.append(document.createTextNode(paper.award));
    meta.append(award);
  }

  copy.append(title, authors, meta);
  article.append(copy);
  return article;
}

function authorship(paper) {
  const names = paper.authors.split(",").map((name) => name.trim().toLowerCase());
  const index = names.findIndex((name) => name.includes("sevastjanova"));
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

function keywordKey(paper) {
  return [...paper.tags].sort((a, b) => a.localeCompare(b)).join("\0");
}

function sharedTags(a, b) {
  const tags = new Set(b.tags);
  return a.tags.reduce((count, tag) => count + Number(tags.has(tag)), 0);
}

function byKeywords(papers) {
  const remaining = [...papers].sort(
    (a, b) => keywordKey(a).localeCompare(keywordKey(b)) || a.title.localeCompare(b.title)
  );
  const ordered = [];
  while (remaining.length) {
    if (!ordered.length) {
      ordered.push(remaining.shift());
      continue;
    }
    const previous = ordered.at(-1);
    let best = 0;
    let bestScore = -1;
    remaining.forEach((paper, index) => {
      const score = sharedTags(previous, paper);
      const closer = score > bestScore || (score === bestScore && paper.title.localeCompare(remaining[best].title) < 0);
      if (closer) {
        bestScore = score;
        best = index;
      }
    });
    ordered.push(remaining.splice(best, 1)[0]);
  }
  return ordered;
}

function renderList() {
  const matched = publications.filter((paper) => active === "all" || paper.tags.includes(active));
  const buckets = new Map();
  for (const paper of matched) {
    const key = `${paper.year || 0}|${authorship(paper)}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(paper);
  }
  const items = [...buckets.keys()]
    .sort((a, b) => {
      const [yearA, placeA] = a.split("|").map(Number);
      const [yearB, placeB] = b.split("|").map(Number);
      return yearB - yearA || placeA - placeB;
    })
    .flatMap((key) => byKeywords(buckets.get(key)));

  const groups = [];
  for (const paper of items) {
    const year = paper.year || "Undated";
    const last = groups.at(-1);
    if (!last || last.year !== year) groups.push({ year, papers: [paper] });
    else last.papers.push(paper);
  }

  list.replaceChildren(
    ...groups.map(({ year, papers }) => {
      const section = document.createElement("section");
      section.className = "paper-year";
      section.setAttribute("aria-label", String(year));

      const time = document.createElement("div");
      time.className = "paper-time";
      const label = document.createElement("span");
      label.className = "paper-time-year";
      label.textContent = year;
      const dot = document.createElement("span");
      dot.className = "paper-time-dot";
      dot.setAttribute("aria-hidden", "true");
      time.append(label, dot);

      const cards = document.createElement("div");
      cards.className = "paper-year-cards";
      cards.append(...papers.map(paperCard));

      section.append(time, cards);
      return section;
    })
  );
}

export function mountPapers() {
  renderFilters();
  renderList();
}
