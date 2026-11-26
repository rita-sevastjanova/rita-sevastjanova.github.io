import { events } from "./data/events.js";

export function mountEvents(container) {
  const cards = events.map((event) => {
    const card = document.createElement("article");
    card.className = "card event-card";

    const shot = document.createElement("div");
    shot.className = "card-shot";
    const image = document.createElement("img");
    image.src = event.image;
    image.alt = event.name;
    shot.append(image);

    const body = document.createElement("div");
    body.className = "card-body";

    const meta = document.createElement("p");
    meta.className = "kicker";
    meta.textContent = `${event.date} · ${event.location}`;

    const title = document.createElement("h3");
    title.textContent = event.name;

    const talk = document.createElement("p");
    talk.className = "event-title";
    talk.textContent = event.title;

    const kind = document.createElement("p");
    kind.className = "event-kind";
    kind.textContent = event.description;

    body.append(meta, title, talk, kind);
    card.append(shot, body);
    return card;
  });

  container.replaceChildren(...cards);
}
