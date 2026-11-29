import { mountDirections } from "./directions.js";
import { mountEvents } from "./events.js";
import { mountPapers } from "./papers.js";
import { mountResumeMap } from "./resume-map.js";

const year = document.querySelector("#year");
year.textContent = String(new Date().getFullYear());

function showView(name) {
  document.querySelectorAll(".view").forEach((view) => {
    view.hidden = view.id !== name;
  });
  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.classList.toggle("is-current", link.dataset.view === name);
  });
  document.querySelector(".menu").setAttribute("aria-expanded", "false");
  document.querySelector(".nav-links").classList.remove("is-open");
  const next = name === "home" ? location.pathname : `#${name}`;
  if (`${location.pathname}${location.hash}` !== next && location.hash !== (name === "home" ? "" : `#${name}`)) {
    history.replaceState(null, "", next);
  }
}

document.querySelectorAll("[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.view);
  });
});

document.querySelector(".menu").addEventListener("click", () => {
  const nav = document.querySelector(".nav-links");
  const open = nav.classList.toggle("is-open");
  document.querySelector(".menu").setAttribute("aria-expanded", String(open));
});

const stream = document.querySelector(".focus .stream");
const generated = "Is this text biased?";
const figure = document.querySelector(".focus");
if (stream && figure && !figure.hidden) {
  document.fonts.ready.then(() => {
    stream.textContent = generated;
    const width = stream.getComputedTextLength();
    stream.setAttribute("x", String(275 - width / 2));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stream.textContent = "";
    const clock = document.querySelector(".lid");
    const cycle = 9000;
    const typeFrom = 5200;
    const typeUntil = 7600;
    const clearAt = 8400;
    const frame = () => {
      const anim = clock?.getAnimations()[0];
      const time = anim ? Number(anim.currentTime) % cycle : 0;
      let count = 0;
      if (time >= typeFrom && time < clearAt) {
        count = time >= typeUntil
          ? generated.length
          : Math.max(1, Math.ceil(((time - typeFrom) / (typeUntil - typeFrom)) * generated.length));
      }
      const next = generated.slice(0, count);
      if (stream.textContent !== next) stream.textContent = next;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

mountDirections(document.querySelector("#direction-list"));
mountEvents(document.querySelector("#event-cards"));
mountPapers();
mountResumeMap(document.querySelector("#resume-map"));

const initial = location.hash.replace("#", "");
showView(initial === "papers" || initial === "resume" ? initial : "home");
