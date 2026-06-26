// Renders the Videos & Media card grid from content/videos.json.
// This JSON file is what the visual editor (CMS) will write to later,
// so adding a video never means touching this code.

async function loadVideos() {
  const grid = document.getElementById("cards");
  if (!grid) return;

  let items;
  try {
    const res = await fetch("content/videos.json", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    items = await res.json();
  } catch (err) {
    grid.innerHTML =
      '<li class="empty-note">Couldn’t load the media list. ' +
      "If you’re opening the file directly, run it through a local " +
      "server instead (see the notes).</li>";
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    grid.innerHTML =
      '<li class="empty-note">Nothing here yet — add your first video or post.</li>';
    return;
  }

  grid.innerHTML = items.map(toCard).join("");
}

function toCard(item) {
  const title = escapeHtml(item.title || "Untitled");
  const source = escapeHtml(item.source || "Link");
  const date = escapeHtml(item.date || "");
  const url = encodeURI(item.url || "#");

  const thumb = item.thumbnail
    ? `<div class="card__thumb"><img src="${encodeURI(item.thumbnail)}" alt="" loading="lazy"></div>`
    : `<div class="card__thumb card__thumb--empty" aria-hidden="true">${source.charAt(0)}</div>`;

  const meta = date ? `<p class="card__meta">${date}</p>` : "";

  return `<li class="card">
    <a href="${url}" target="_blank" rel="noopener noreferrer">
      ${thumb}
      <p class="card__source">${source}</p>
      <h2 class="card__title">${title}</h2>
      ${meta}
    </a>
  </li>`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

loadVideos();
