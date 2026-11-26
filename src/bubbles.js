import * as d3 from "d3";
import { projects } from "./data/projects.js";

const RADIUS = { xl: 58, lg: 46, md: 38, sm: 32 };

const CLUSTERS = {
  "Embedding spaces": { x: 0.28, y: 0.4 },
  Generation: { x: 0.7, y: 0.74 },
  "Bias and steering": { x: 0.76, y: 0.28 },
};

export function mountBubbles(container, onSelect) {
  const nodes = projects.map((project) => ({
    ...project,
    r: RADIUS[project.size] || 40,
  }));

  const field = d3.select(container);
  field.selectAll("*").remove();

  const bubbles = field
    .selectAll("button")
    .data(nodes)
    .join("button")
    .attr("type", "button")
    .attr("class", "bubble")
    .style("background", (d) => d.color)
    .style("width", (d) => `${d.r * 2}px`)
    .style("height", (d) => `${d.r * 2}px`)
    .html((d) => `<span>${d.short}</span>`)
    .on("click", (event, d) => {
      bubbles.classed("is-active", (node) => node === d);
      onSelect(d);
    });

  const simulation = d3
    .forceSimulation(nodes)
    .force("x", d3.forceX((d) => target(d).x).strength(0.18))
    .force("y", d3.forceY((d) => target(d).y).strength(0.18))
    .force("collide", d3.forceCollide((d) => d.r + 6).iterations(2))
    .on("tick", () => {
      const { width, height } = size();
      nodes.forEach((d) => {
        d.x = Math.max(d.r + 2, Math.min(width - d.r - 2, d.x));
        d.y = Math.max(d.r + 2, Math.min(height - d.r - 2, d.y));
      });
      bubbles.style("transform", (d) => `translate(${d.x - d.r}px, ${d.y - d.r}px)`);
    });

  function target(d) {
    const { width, height } = size();
    const spot = CLUSTERS[d.cluster];
    return { x: width * spot.x, y: height * spot.y };
  }

  function size() {
    const rect = container.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  function reheat() {
    nodes.forEach((node) => {
      const spot = target(node);
      if (node.x == null) node.x = spot.x + (Math.random() - 0.5) * 20;
      if (node.y == null) node.y = spot.y + (Math.random() - 0.5) * 20;
    });
    simulation.alpha(0.6).restart();
  }

  const drag = d3
    .drag()
    .on("start", (event, d) => {
      if (!event.active) simulation.alphaTarget(0.25).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", (event, d) => {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });

  bubbles.call(drag);
  reheat();

  const observer = new ResizeObserver(() => reheat());
  observer.observe(container);

  return () => {
    simulation.stop();
    observer.disconnect();
  };
}
