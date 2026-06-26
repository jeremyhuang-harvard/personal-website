// About page: build the timeline from content/about.txt, then animate it.
// Edit the text file to change the page — no need to touch this code.

(function () {
  const KEYS = ["headline", "year", "title", "image", "alt", "side", "style"];

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  // escape, then turn [label](url) into a link (used for body paragraphs)
  function inline(text) {
    return escHtml(text).replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (m, label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
  }

  // ---- parse one block into {meta, paragraphs} ----
  function parseBlock(text) {
    const meta = {};
    const bodyLines = [];
    text.split("\n").forEach((line) => {
      if (/^\s*#/.test(line)) return;                     // comment
      const m = line.match(/^\s*([A-Za-z]+)\s*:\s*(.*)$/);
      if (m && KEYS.indexOf(m[1].toLowerCase()) !== -1) {
        meta[m[1].toLowerCase()] = m[2].trim();
      } else {
        bodyLines.push(line);
      }
    });
    const paragraphs = [];
    let cur = [];
    bodyLines.forEach((l) => {
      if (l.trim() === "") {
        if (cur.length) { paragraphs.push(cur.join(" ").trim()); cur = []; }
      } else {
        cur.push(l.trim());
      }
    });
    if (cur.length) paragraphs.push(cur.join(" ").trim());
    return { meta, paragraphs: paragraphs.filter(Boolean) };
  }

  // ---- build the DOM from the parsed content ----
  function render(raw) {
    const blocks = raw
      .split(/^\s*---\s*$/m)
      .map((b) => b.trim())
      .filter(Boolean)
      .map(parseBlock);

    const timeline = document.getElementById("timeline");
    if (!timeline) return;
    const main = timeline.parentNode;

    blocks.forEach((blk) => {
      const meta = blk.meta;

      // a block with no title just supplies the headline
      if (!meta.title) {
        if (meta.headline) {
          const h = document.getElementById("about-headline");
          if (h) h.textContent = meta.headline;
        }
        return;
      }

      const isClosing = (meta.style || "").toLowerCase() === "closing";

      const sec = document.createElement("section");
      sec.className = "life";
      if (meta.side) sec.dataset.side = meta.side.toLowerCase();

      let html = "";
      if (meta.image && !isClosing) {
        html += `<img class="life__art" src="${escHtml(meta.image)}" alt="${escHtml(meta.alt || "")}">`;
      }
      html += `<div class="life__text"><h2 class="life__head">`;
      if (meta.year) html += `<span class="year">${escHtml(meta.year)}</span> · `;
      html += `${escHtml(meta.title)}</h2>`;
      blk.paragraphs.forEach((p) => { html += `<p>${inline(p)}</p>`; });
      html += `</div>`;
      sec.innerHTML = html;
      timeline.appendChild(sec);

      // the closing block also drops its image centered below the timeline
      if (isClosing && meta.image) {
        const fig = document.createElement("figure");
        fig.className = "closing";
        fig.innerHTML = `<img class="closing__img" src="${escHtml(meta.image)}" alt="${escHtml(meta.alt || "")}">`;
        main.appendChild(fig);
      }
    });
  }

  // ---- motion: opacity reveal + live scroll rotation + arrow + cue ----
  function initMotion() {
    const lifes = document.querySelectorAll(".life");
    const closing = document.querySelector(".closing");
    const revealTargets = [...lifes, ...(closing ? [closing] : [])];

    if ("IntersectionObserver" in window && revealTargets.length) {
      const obs = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.classList.toggle("is-visible", e.isIntersecting)),
        { threshold: 0, rootMargin: "-25% 0px -25% 0px" }
      );
      revealTargets.forEach((t) => obs.observe(t));
    } else {
      revealTargets.forEach((t) => t.classList.add("is-visible"));
    }

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arrow = document.querySelector(".about-arrow");
    const cue = document.querySelector(".scroll-cue");
    const rotEls = document.querySelectorAll(".life__art, .closing__img");
    const ARROW_BASE = 16, ARROW_RANGE = 26, ARROW_SPAN = 700, ROT_RANGE = 8;

    let ticking = false;
    function frame() {
      const vh = window.innerHeight, mid = vh / 2;
      if (!reduce) {
        rotEls.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          let p = (mid - (r.top + r.height / 2)) / vh;
          p = Math.max(-1, Math.min(1, p * 2));
          const dir = i % 2 === 0 ? 1 : -1;
          const range = el.classList.contains("closing__img") ? ROT_RANGE * 2.2 : ROT_RANGE;
          el.style.transform = `rotate(${(p * range * dir).toFixed(2)}deg)`;
        });
        if (arrow) {
          const t = Math.min(1, window.scrollY / ARROW_SPAN);
          arrow.style.transform = `rotate(${ARROW_BASE + t * ARROW_RANGE}deg)`;
        }
      }
      if (cue) cue.style.opacity = window.scrollY > 60 ? "0" : "";
      ticking = false;
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    frame();
  }

  // ---- go ----
  fetch("content/about.txt", { cache: "no-store" })
    .then((res) => { if (!res.ok) throw new Error(res.status); return res.text(); })
    .then((raw) => { render(raw); initMotion(); })
    .catch((err) => {
      console.warn("Couldn't load content/about.txt — is the site running on a local server?", err);
      const t = document.getElementById("timeline");
      if (t) t.innerHTML = '<p style="text-align:center;color:var(--muted)">Couldn’t load the About content.</p>';
    });
})();
