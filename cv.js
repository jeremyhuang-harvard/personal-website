// CV page: build the short CV from content/cv.txt.
// Edit that text file to update the page — no need to touch this code.
(function () {
  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }
  // escape, then turn [label](url) into links
  function inline(text) {
    return escHtml(text).replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (m, label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
  }

  function parse(raw) {
    const meta = {};
    const sections = [];
    let section = null, entry = null;
    raw.split("\n").forEach((line) => {
      if (/^\s*#\s/.test(line)) return;   // "# " comment (not "##" headers)
      const t = line.trim();
      if (t === "") return;
      let m;
      if ((m = t.match(/^##\s+(.*)$/))) { section = { title: m[1].trim(), entries: [] }; sections.push(section); entry = null; return; }
      if ((m = t.match(/^=\s+(.*)$/)))  { entry = { title: m[1].trim(), when: "", lines: [] }; if (section) section.entries.push(entry); return; }
      if ((m = t.match(/^when:\s*(.*)$/i))) { if (entry) entry.when = m[1].trim(); return; }
      if (!entry && (m = t.match(/^([A-Za-z-]+)\s*:\s*(.*)$/)) && ["pdf", "pdf-label"].indexOf(m[1].toLowerCase()) !== -1) {
        meta[m[1].toLowerCase()] = m[2].trim(); return;
      }
      if (entry) entry.lines.push(t);
    });
    return { meta, sections };
  }

  function render({ meta, sections }) {
    const root = document.getElementById("cv");
    if (!root) return;
    let html = "";

    if (meta.pdf) {
      html += `<a class="cv-pdf" href="${escHtml(meta.pdf)}" target="_blank" rel="noopener noreferrer">`
            + `${escHtml(meta["pdf-label"] || "Read the full CV (PDF)")} <span aria-hidden="true">&rarr;</span></a>`;
    }

    sections.forEach((sec) => {
      html += `<section class="cv-section"><h2 class="cv-h">${inline(sec.title)}</h2>`;
      sec.entries.forEach((e) => {
        html += `<div class="cv-entry">`;
        html += `<div class="cv-when">${escHtml(e.when)}</div>`;
        html += `<div class="cv-what"><h3 class="cv-title">${inline(e.title)}</h3>`;
        e.lines.forEach((l) => { html += `<p class="cv-line">${inline(l)}</p>`; });
        html += `</div></div>`;
      });
      html += `</section>`;
    });

    root.innerHTML = html;
  }

  fetch("content/cv.txt", { cache: "no-store" })
    .then((res) => { if (!res.ok) throw new Error(res.status); return res.text(); })
    .then((raw) => render(parse(raw)))
    .catch((err) => {
      console.warn("Couldn't load content/cv.txt — is the site on a local server?", err);
      const r = document.getElementById("cv");
      if (r) r.innerHTML = '<p style="text-align:center;color:var(--muted)">Couldn’t load the CV content.</p>';
    });
})();
