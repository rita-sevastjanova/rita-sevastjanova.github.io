import { geoMercator, geoPath } from "d3";
import { feature } from "topojson-client";
import { milestones } from "./data/milestones.js";
import { featuredProjects } from "./directions.js";

export function mountResumeMap(root) {
  const list = root.querySelector(".stops");

  fetch("/data/countries-50m.json")
    .then((response) => response.json())
    .then((world) => drawMap(root, list, world));
}

function drawMap(root, list, world) {
  const countries = feature(world, world.objects.countries).features.filter((d) => d.id);
  const degree = (text) => text.replace(/^(B\.Sc\.|M\.Sc\.|Ph\.D\. and research associate|Ph\.D\.|Postdoctoral researcher|PostDoc)/, '<span class="stop-degree">$1</span>');

  const ns = "http://www.w3.org/2000/svg";
  const svgEl = (name, attrs) => {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };

  list.innerHTML = milestones.map((stop) => {
    const lines = (Array.isArray(stop.detail) ? stop.detail : stop.detail ? [stop.detail] : [])
      .map((line) => {
        const text = typeof line === "string" ? line : line.text;
        const phase = typeof line === "string" ? "" : line.phase || "";
        return `<span class="stop-line"${phase ? ` data-phase="${phase}"` : ""}>${degree(text)}</span>`;
      })
      .join("");
    const award = stop.role?.award
      ? `<span class="stop-award"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.8 13.6 7.2 21l4.8-2.4L16.8 21l-1.6-7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>${stop.role.award}</span></span>`
      : "";
    const thesis = stop.role?.thesis
      ? `<span class="stop-thesis"><span class="stop-thesis-label">Dissertation: </span><span>${stop.role.thesis.title}</span><a href="${stop.role.thesis.href}" target="_blank" rel="noopener" aria-label="Open the dissertation PDF"><svg viewBox="0 0 34 18" aria-hidden="true"><rect width="34" height="18" rx="2" fill="currentColor"/><text x="17" y="13.2" text-anchor="middle" fill="#fff" font-size="11" font-family="Arial, Helvetica, sans-serif" font-weight="700">PDF</text></svg></a></span>`
      : "";
    const roleLines = stop.role
      ? (Array.isArray(stop.role.text) ? stop.role.text : [stop.role.text])
          .map((line) => `<span class="stop-role-line">${degree(line)}</span>`)
          .join("")
      : "";
    const roleText = stop.role
      ? `<p class="stop-role"><span data-phase="${stop.role.phase}">${roleLines}</span>${thesis}${award}</p>`
      : "";
    return `
      <li class="stop-row" data-id="${stop.id}">
        <div class="stop-card">
          <div class="stop-head">
            <div class="stop-copy">
              <div class="stop-main">
                <span class="stop-years">${stop.years}</span>
                <span class="stop-place">${stop.city}, <span class="stop-country">${stop.country}</span><svg class="stop-contour" data-country="${stop.countryId}" role="img" aria-label="${stop.country}, marking ${stop.city}"></svg></span>
                <span class="stop-title">${stop.title}</span>
              </div>
              ${lines ? `<div class="stop-detail">${lines}</div>` : ""}
              ${roleText}
            </div>
          </div>
        </div>
      </li>
    `;
  }).join("");

  root.querySelector(".project-col").innerHTML = milestones
    .filter((stop) => stop.projects.length || stop.papers.length)
    .map((stop) => `<ul class="stop-projects" data-id="${stop.id}"></ul>`)
    .join("");

  const researchGroups = {
    representations: "Methods for exploring language model learned representations.",
    biases: "Methods for exploring language model biases.",
    intent: "Methods for clarifying user intent.",
  };
  const researchGroupOf = {
    LMFingerprints: "representations",
    "Adapter comparison": "representations",
    "Explainable Mapper": "representations",
    TopoAlign: "representations",
    "Prompt comparison": "biases",
    TreeTracer: "biases",
    PleaSQLarify: "intent",
    "Let Me Clarify": "intent",
  };
  const research = featuredProjects
    .map((project) => ({
      ...project,
      phase: project.year <= 2023 ? "phd" : "postdoc",
      group: researchGroupOf[project.name] || "",
    }))
    .sort((a, b) => (a.group === b.group ? a.year - b.year : ["representations", "biases", "intent"].indexOf(a.group) - ["representations", "biases", "intent"].indexOf(b.group)));
  root.querySelector(".research-col").innerHTML = `
    <ul class="stop-projects research-projects">
      ${research.map((project, index) => {
        const groupStarts = index === 0 || project.group !== research[index - 1].group;
        const groupLabel = groupStarts && researchGroups[project.group]
          ? `<li class="research-label${index > 0 ? " research-split" : ""}">${researchGroups[project.group]}</li>`
          : "";
        const shot = project.image
          ? `<a class="research-shot" href="${project.link}" target="_blank" rel="noopener"><img src="${project.image}" alt="Screenshot of ${project.name}"${project.focus ? ` style="object-position: ${project.focus}"` : ""}></a>`
          : "";
        const award = project.award
          ? `<p class="project-award"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.8 13.6 7.2 21l4.8-2.4L16.8 21l-1.6-7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>${project.award}</p>`
          : "";
        return `${groupLabel}<li data-phase="${project.phase}"><div class="research-copy"><a class="stop-project-name" href="${project.link}" target="_blank" rel="noopener">${project.name}</a><span class="stop-project-years">${project.year}${project.venue ? ` · ${project.venue}` : ""}</span><span class="stop-project-note">${project.sentence}</span>${award}</div>${shot}</li>`;
      }).join("")}
    </ul>`;

  root.querySelector(".project-col").addEventListener("mousedown", (event) => {
    if (event.target.closest(".stop-projects li")) event.preventDefault();
  });

  list.addEventListener("mouseover", revealTip);
  list.addEventListener("focusin", revealTip);

  function revealTip(event) {
    const item = event.target.closest(".stop-projects li");
    if (!item?.querySelector(".stop-project-tip") || item.contains(event.relatedTarget)) return;
    requestAnimationFrame(() => {
      const tip = item.querySelector(".stop-project-tip");
      if (!tip) return;
      const box = tip.getBoundingClientRect();
      if (box.height && (box.bottom > window.innerHeight - 8 || box.top < 8)) {
        tip.scrollIntoView({ block: "nearest" });
      }
    });
  }

  paintProjects();
  drawContours(countries);
  requestAnimationFrame(() => drawWires());
  document.fonts?.ready.then(() => drawWires());
  const redrawWires = new ResizeObserver(() => drawWires());
  redrawWires.observe(root.querySelector(".journey-copy"));
  redrawWires.observe(root.querySelector(".project-col"));

  function paintProjects() {
    for (const stop of milestones) {
      const ul = root.querySelector(`.stop-projects[data-id="${stop.id}"]`);
      if (!ul) continue;
      const items = stop.projects;
      ul.setAttribute("aria-label", `Projects in ${stop.city}`);
      ul.innerHTML = `
        ${items.map((item) => {
          const phase = item.phase || "";
          return `<li${phase ? ` data-phase="${phase}"` : ""}${item.did ? ` tabindex="0"` : ""}><span class="stop-project-name">${item.name}</span>${item.years ? `<span class="stop-project-years">${item.years}</span>` : ""}<span class="stop-project-note">${item.note}</span>${item.did ? `<span class="stop-project-tip" role="tooltip">${item.did}</span>` : ""}</li>`;
        }).join("")}
      `;
    }
    drawWires();
  }

  function alignProjects() {
    const board = root.querySelector(".stops-board");
    const items = [...board.querySelectorAll(".project-col li")];
    for (const item of items) item.style.marginTop = "";
    if (window.matchMedia("(max-width: 800px)").matches) return;
    for (const id of ["bsc", "msc", "phd", "postdoc"]) {
      const phaseEl = board.querySelector(`.stop-line[data-phase="${id}"], .stop-role:has([data-phase="${id}"])`);
      const item = board.querySelector(`.project-col li[data-phase="${id}"]`);
      if (!phaseEl || !item) continue;
      const current = item.getBoundingClientRect().top;
      const previous = item.previousElementSibling?.getBoundingClientRect().bottom;
      const target = Math.max(phaseEl.getBoundingClientRect().top - 80, previous ? previous + 8 : -Infinity);
      const shift = target - current;
      if (Math.abs(shift) > 1) {
        const margin = parseFloat(getComputedStyle(item).marginTop) || 0;
        item.style.marginTop = `${margin + shift}px`;
      }
    }
  }

  function drawWires() {
    alignProjects();
    const board = root.querySelector(".stops-board");
    const svg = board.querySelector(".phase-wires");
    const box = board.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.replaceChildren();
    if (box.width < 8 || window.matchMedia("(max-width: 800px)").matches) return;

    const projects = board.querySelector(".project-col").getBoundingClientRect();
    const research = board.querySelector(".research-col").getBoundingClientRect();
    const xProjectR = projects.right - box.left;
    const xResearchL = research.left - box.left;

    for (const id of ["bsc", "msc", "phd", "postdoc"]) {
      const phaseEl = board.querySelector(`.stop-line[data-phase="${id}"], .stop-role:has([data-phase="${id}"])`);
      const items = [...board.querySelectorAll(`.project-col li[data-phase="${id}"]`)];
      if (!phaseEl || !items.length) continue;
      const from = phaseEl.getBoundingClientRect();
      const source = { top: from.top - box.top, bottom: from.bottom - box.top };
      fan(svg, svgEl, from.left - box.left, source, xProjectR, items.map((item) => spanOf(item, box)), id);

      const papers = [...board.querySelectorAll(`.research-col li[data-phase="${id}"]`)];
      if (!papers.length) continue;
      fan(svg, svgEl, from.right - box.left, source, xResearchL, papers.map((item) => spanOf(item.querySelector(".research-copy"), box)), id);
    }
  }

  function spanOf(item, box) {
    const rect = item.getBoundingClientRect();
    return { top: rect.top - box.top, bottom: rect.bottom - box.top };
  }

  function fan(svg, svgEl, x1, source, x2, targets, phase) {
    const ordered = [...targets].sort((a, b) => a.top - b.top);
    const height = (source.bottom - source.top) / ordered.length;
    ordered.forEach((target, index) => {
      const top = source.top + index * height;
      svg.append(svgEl("path", {
        d: ribbon(x1, top, top + height, x2, target.top, target.bottom),
        "data-phase": phase,
      }));
    });
  }

  function ribbon(x1, top1, bot1, x2, top2, bot2) {
    const dx = Math.sign(x2 - x1 || 1) * Math.max(16, Math.abs(x2 - x1) * 0.5);
    const n = (value) => value.toFixed(1);
    return [
      `M ${n(x1)} ${n(top1)}`,
      `C ${n(x1 + dx)} ${n(top1)}, ${n(x2 - dx)} ${n(top2)}, ${n(x2)} ${n(top2)}`,
      `L ${n(x2)} ${n(bot2)}`,
      `C ${n(x2 - dx)} ${n(bot2)}, ${n(x1 + dx)} ${n(bot1)}, ${n(x1)} ${n(bot1)}`,
      "Z",
    ].join(" ");
  }

  function alignResearch(board) {
    const funded = board.querySelector(".project-col li[data-phase='postdoc']");
    const research = board.querySelector(".research-col li[data-phase='postdoc']");
    if (!funded || !research) return;
    const current = parseFloat(research.style.marginTop) || 0;
    const delta = funded.getBoundingClientRect().top - research.getBoundingClientRect().top;
    if (Math.abs(delta) > 1) research.style.marginTop = `${current + delta}px`;
  }

  function drawResearch(svg, box, board, byId) {
    const projectCol = board.querySelector(".project-col");
    const researchCol = board.querySelector(".research-col");
    if (!projectCol || !researchCol) return;
    const gutterLeft = projectCol.getBoundingClientRect().right - box.left + 6;
    const gutterRight = researchCol.getBoundingClientRect().left - box.left - 4;
    if (gutterRight - gutterLeft < 16) return;
    const lanes = { postdoc: gutterRight - 8, phd: gutterRight - 22 };
    const gap = interiorGap(textBands(projectCol, box), 12, box.height - 12);
    if (!gap) return;
    const cross = { phd: gap.y0 + 8, postdoc: gap.y1 - 8 };
    const turn = 12;

    for (const id of ["phd", "postdoc"]) {
      const phase = byId[id];
      const names = [...researchCol.querySelectorAll(`li[data-phase="${id}"] .stop-project-name`)];
      if (!phase || !names.length || phase.lane == null) continue;
      const dots = names.map((name) => {
        const to = name.getBoundingClientRect();
        return { x: to.left - box.left - 6, y: to.top + to.height / 2 - box.top };
      });
      const endX = Math.min(...dots.map((dot) => dot.x)) - 2.6;
      const lane = Math.min(lanes[id], endX - 8);
      const funded = [...projectCol.querySelectorAll(`li[data-phase="${id}"] .stop-project-name`)].map((name) => {
        const rect = name.getBoundingClientRect();
        return { y: rect.top + rect.height / 2 - box.top, x: rect.left - box.left - 12 };
      });
      const left = Math.min(turn, Math.abs(phase.lane - phase.x1) / 2);
      const right = Math.min(turn, Math.max(0, (funded.length ? Math.min(...funded.map((item) => item.x)) - 2.6 : phase.lane) - phase.lane) / 2);
      const bracketTop = funded.length ? Math.min(...funded.map((item) => item.y)) + right : phase.y1;
      const bracketBottom = phase.y1 - left;
      const crossY = id === "phd" ? bracketBottom : cross[id];
      if (crossY < bracketTop - 1) {
        svg.append(svgEl("path", { d: `M ${phase.lane.toFixed(1)} ${bracketTop.toFixed(1)} V ${crossY.toFixed(1)}` }));
      } else if (crossY > bracketBottom + 1) {
        svg.append(svgEl("path", { d: `M ${phase.lane.toFixed(1)} ${bracketBottom.toFixed(1)} V ${crossY.toFixed(1)}` }));
      }
      drawGroup(svg, phase.lane, crossY, lane, dots, endX, turn);
      for (const dot of dots) {
        svg.append(svgEl("circle", { cx: dot.x.toFixed(1), cy: dot.y.toFixed(1), r: "2.6" }));
      }
    }
  }

  function textBands(scope, box) {
    const raw = [...scope.querySelectorAll(".stop-project-name, .stop-project-years, .stop-project-note, .stop-list-kicker")]
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return [rect.top - box.top - 4, rect.bottom - box.top + 4];
      })
      .filter((band) => band[1] > band[0])
      .sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const band of raw) {
      const last = merged.at(-1);
      if (!last || band[0] > last[1]) merged.push([...band]);
      else last[1] = Math.max(last[1], band[1]);
    }
    return merged;
  }

  function interiorGap(bands, min, max) {
    const gaps = [];
    let cursor = min;
    const sorted = [...bands].sort((a, b) => a[0] - b[0]);
    for (const [start, end] of sorted) {
      if (start - cursor >= 20 && start < max - 24) gaps.push({ y0: cursor, y1: start, size: start - cursor });
      cursor = Math.max(cursor, end);
    }
    if (!gaps.length) return null;
    return gaps.reduce((best, gap) => gap.size > best.size ? gap : best);
  }

  function singleLink(x1, y1, lane, y2, xEnd, turn) {
    if (Math.abs(y2 - y1) < 8) return `M ${x1.toFixed(1)} ${y1.toFixed(1)} H ${xEnd.toFixed(1)}`;
    const dir = Math.sign(y2 - y1);
    const left = Math.min(turn, Math.abs(lane - x1) / 2);
    const right = Math.min(turn, Math.max(0, xEnd - lane) / 2, Math.abs(y2 - y1) / 2);
    return [
      `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      `H ${(lane - left).toFixed(1)}`,
      `Q ${lane.toFixed(1)} ${y1.toFixed(1)} ${lane.toFixed(1)} ${(y1 + dir * left).toFixed(1)}`,
      `V ${(y2 - dir * right).toFixed(1)}`,
      `Q ${lane.toFixed(1)} ${y2.toFixed(1)} ${(lane + right).toFixed(1)} ${y2.toFixed(1)}`,
      `H ${xEnd.toFixed(1)}`,
    ].join(" ");
  }

  function drawGroup(svg, x1, y1, lane, dots, endX, turn) {
    const top = Math.min(...dots.map((dot) => dot.y));
    const bottom = Math.max(...dots.map((dot) => dot.y));
    const right = Math.min(turn, Math.max(0, endX - lane) / 2);
    const left = Math.min(turn, Math.abs(lane - x1) / 2);
    const aligned = dots.find((dot) => Math.abs(dot.y - y1) <= Math.max(left, 4));
    const capTop = top < y1 - turn;
    const capBottom = bottom > y1 + turn;
    const spineTop = capTop ? top + right : y1 + left;
    const spineBottom = capBottom ? bottom - right : y1 - left;

    if (aligned) {
      svg.append(svgEl("path", { d: singleLink(x1, y1, lane, aligned.y, endX, turn) }));
    }

    const commands = [];
    if (capTop) {
      commands.push(
        `M ${endX.toFixed(1)} ${top.toFixed(1)}`,
        `H ${(lane + right).toFixed(1)}`,
        `Q ${lane.toFixed(1)} ${top.toFixed(1)} ${lane.toFixed(1)} ${spineTop.toFixed(1)}`
      );
    } else if (!aligned) {
      commands.push(meetLane(x1, y1, lane, turn, true));
    }
    if (spineBottom - spineTop > 1) commands.push(`${commands.length ? "" : `M ${lane.toFixed(1)} ${spineTop.toFixed(1)} `}V ${spineBottom.toFixed(1)}`.trim());
    if (capBottom) {
      commands.push(`Q ${lane.toFixed(1)} ${bottom.toFixed(1)} ${(lane + right).toFixed(1)} ${bottom.toFixed(1)} H ${endX.toFixed(1)}`);
    } else if (capTop && !aligned) {
      commands.push(`Q ${lane.toFixed(1)} ${y1.toFixed(1)} ${(lane - left).toFixed(1)} ${y1.toFixed(1)} H ${x1.toFixed(1)}`);
    }
    if (commands.length) svg.append(svgEl("path", { d: commands.join(" ") }));

    for (const dot of dots) {
      if (Math.abs(dot.y - top) < 0.5 && capTop) continue;
      if (Math.abs(dot.y - bottom) < 0.5 && capBottom) continue;
      if (aligned && dot === aligned) continue;
      svg.append(svgEl("path", { d: `M ${lane.toFixed(1)} ${dot.y.toFixed(1)} H ${endX.toFixed(1)}` }));
    }
  }
  function meetLane(x1, y1, lane, turn, cornerDown) {
    const left = Math.min(turn, Math.abs(lane - x1) / 2);
    const dir = cornerDown ? 1 : -1;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} H ${(lane - left).toFixed(1)} Q ${lane.toFixed(1)} ${y1.toFixed(1)} ${lane.toFixed(1)} ${(y1 + dir * left).toFixed(1)}`;
  }

  function tick(lane, y, xEnd, turn, fromBelow) {
    const bend = Math.min(turn, Math.max(0, xEnd - lane) / 2);
    const y0 = fromBelow ? y + bend : y - bend;
    return `M ${lane.toFixed(1)} ${y0.toFixed(1)} Q ${lane.toFixed(1)} ${y.toFixed(1)} ${(lane + bend).toFixed(1)} ${y.toFixed(1)} H ${xEnd.toFixed(1)}`;
  }

  function textRects(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    return [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
  }

  function drawContours(countries) {
    const projection = geoMercator().fitExtent(
      [[0, 0], [480, 640]],
      { type: "MultiPoint", coordinates: [[5.4, 45.6], [28.5, 60.8]] },
    );
    const outline = geoPath(projection);
    const pad = 18;
    const shapes = milestones.map((stop) => {
      const country = countries.find((feature) => feature.id === stop.countryId);
      const bounds = country ? outline.bounds(country) : null;
      return { stop, country, bounds };
    }).filter((shape) => shape.bounds);
    const germany = shapes.find((shape) => shape.stop.id === "konstanz");
    const germanyWidth = germany.bounds[1][0] - germany.bounds[0][0];
    const factor = 52 / germanyWidth;

    for (const { stop, country, bounds } of shapes) {
      const svg = list.querySelector(`.stop-contour[data-country="${stop.countryId}"]`);
      if (!svg) continue;
      const x0 = bounds[0][0] - pad;
      const y0 = bounds[0][1] - pad;
      const vbW = bounds[1][0] - bounds[0][0] + pad * 2;
      const vbH = bounds[1][1] - bounds[0][1] + pad * 2;
      const [x, y] = projection(stop.coordinates);
      const scale = stop.id === "zurich" ? 1.28 : 1;
      svg.setAttribute("viewBox", `${x0} ${y0} ${vbW} ${vbH}`);
      svg.style.width = `${(vbW * factor * scale).toFixed(1)}px`;
      svg.style.height = `${(vbH * factor * scale).toFixed(1)}px`;
      svg.style.setProperty("--contour-stroke", (1.2 / factor).toFixed(2));
      svg.append(
        svgEl("path", { class: "contour-land", d: outline(country) || "" }),
        svgEl("circle", { class: "contour-dot", cx: x.toFixed(1), cy: y.toFixed(1), r: (3.6 / factor).toFixed(2) }),
      );
    }
  }
}
