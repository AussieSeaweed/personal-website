(() => {
  const disclosure = document.querySelector("[data-email]");
  const email = document.getElementById("email");
  email.hidden = true;
  disclosure.hidden = false;
  disclosure.addEventListener("click", () => {
    email.hidden = !email.hidden;
    disclosure.setAttribute("aria-expanded", String(!email.hidden));
  });

  // All papers and links are in the HTML, including when scripting is disabled.
  const filters = document.querySelector(".filters");
  const buttons = [...filters.querySelectorAll("[data-filter]")];
  const list = document.querySelector(".items");
  const papers = [...list.querySelectorAll("article")];
  const count = document.querySelector("h2 sup");
  const pager = document.querySelector(".pager");
  const range = pager.querySelector(".range");
  const previous = pager.querySelector('[data-step="-1"]');
  const next = pager.querySelector('[data-step="1"]');
  const compact = matchMedia("(max-width: 680px)");
  let matches = papers;
  let page = 0;

  for (const paper of papers) {
    const filter = buttons.find(button => button.dataset.filter === paper.dataset.type);
    const mark = filter?.querySelector(".key");
    if (mark) paper.querySelector(".imprint").prepend(mark.cloneNode(true));
  }

  function showPage() {
    const size = compact.matches ? 4 : 5;
    const start = page * size;
    const visible = matches.slice(start, start + size);
    for (const paper of papers) paper.hidden = !visible.includes(paper);

    count.textContent = matches.length;
    list.classList.toggle("full", visible.length === size);
    previous.disabled = page === 0;
    next.disabled = start + size >= matches.length;
    pager.hidden = matches.length <= size;
    range.textContent = (start + 1) + "–" + (start + visible.length) + " of " + matches.length;
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
      const type = button.dataset.filter;
      matches = type === "all" ? papers : papers.filter(paper => paper.dataset.type === type);
      page = 0;
      showPage();
    });
  }

  pager.addEventListener("click", event => {
    const button = event.target.closest("[data-step]");
    if (!button || button.disabled) return;
    page += Number(button.dataset.step);
    showPage();
  });

  compact.addEventListener("change", () => {
    // Keep the first visible article on screen across a change in page size.
    const start = matches.findIndex(paper => !paper.hidden);
    page = Math.floor(Math.max(0, start) / (compact.matches ? 4 : 5));
    showPage();
  });

  filters.hidden = false;
  showPage();
})();
