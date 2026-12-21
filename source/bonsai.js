(() => {
  const button = document.querySelector(".toggle-tree");
  const tip = document.getElementById("bonsai-stages");
  const labels = tip.querySelectorAll("span");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const west = button.querySelector(".west");
  const east = button.querySelector(".east");
  const left = button.querySelector(".joins-left");
  const right = button.querySelector(".joins-right");
  const origin = button.querySelector(".origin");
  const stem = button.querySelector(".stem");
  const opening = button.querySelector(".opening");
  const sequence = button.querySelector(".sequence");
  const stages = [
    { name: "Refine", time: 0, action: "Fold the two matching branches together" },
    { name: "Fold", time: 560, action: "Trim the forced opening decision" },
    { name: "Trim", time: 960, action: "Refine again to restore both branches" },
  ];
  let stage = 0;
  let progress = 0;
  let frame;

  function ease(value) {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  }

  // A single timeline lets a click interrupt either step without a jump.
  function draw(time) {
    progress = time;
    const fold = ease(time / stages[1].time);
    const trim = ease((time - stages[1].time) / (stages[2].time - stages[1].time));
    const x = 36 * (1 - fold);
    const turn = 2 * fold - 1;
    const rootY = 23.8 * trim;
    const openingY = 11.9 + rootY / 2;

    function joins(offset) {
      const top = trim === 1 ? "" : `M0 ${openingY}L${offset} 23.8`;
      return top + `M${offset} 87.5L0 99.4`;
    }

    left.setAttribute("d", joins(-x));
    right.setAttribute("d", joins(x));
    west.setAttribute("transform", `translate(${-x} 0)`);
    east.setAttribute("transform", `translate(${x} 0) scale(${turn} 1)`);
    const opacity = Math.min(1, (1 - fold) * 5);
    right.setAttribute("opacity", opacity);
    east.setAttribute("opacity", opacity * (0.36 + 0.64 * Math.abs(turn)));
    right.style.display = east.style.display = fold === 1 ? "none" : "";

    origin.setAttribute("cy", rootY);
    stem.setAttribute("d", `M0 ${rootY}V${openingY}`);
    opening.setAttribute("transform", `translate(0 ${openingY}) scale(${1 - trim})`);
    sequence.setAttribute("r", 2.95 * (1 - trim));
    opening.style.display = stem.style.display = sequence.style.display = trim === 1 ? "none" : "";
    tip.style.setProperty("--diagram-height", `${(108 - rootY) * 100 / 138}cqw`);
  }

  function advance() {
    stage = (stage + 1) % stages.length;
    const { name, action, time } = stages[stage];
    button.dataset.stage = name;
    button.setAttribute("aria-label", `${name}. ${action}`);
    labels.forEach((label, i) => label.classList.toggle("current", i === stage));

    cancelAnimationFrame(frame);
    if (reducedMotion.matches || progress === time) {
      draw(time);
      return;
    }
    const from = progress;
    const start = performance.now();
    const duration = Math.abs(time - from) * (time === 0 ? 0.8 : 1);
    function step(now) {
      const ratio = Math.max(0, (now - start) / duration);
      if (ratio >= 1) {
        draw(time);
      } else {
        draw(from + (time - from) * ratio);
        frame = requestAnimationFrame(step);
      }
    }
    frame = requestAnimationFrame(step);
  }

  reducedMotion.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    draw(stages[stage].time);
  });

  let timer;
  function showTip() {
    clearTimeout(timer);
    tip.hidden = false;
  }
  function hideTip() {
    clearTimeout(timer);
    tip.hidden = true;
  }
  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "touch") return;
    clearTimeout(timer);
    timer = setTimeout(showTip, 180);
  });
  button.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") hideTip();
  });
  button.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") return;
    showTip();
    timer = setTimeout(hideTip, 1500);
  });
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) showTip();
  });
  button.addEventListener("blur", hideTip);
  button.addEventListener("keydown", event => {
    if (event.key === "Escape") hideTip();
  });
  button.addEventListener("click", advance);
  button.disabled = false;
})();
