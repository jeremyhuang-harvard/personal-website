// Fill the enclosed (interior) transparent areas of flagged images with paper,
// so a line-drawing PNG with a see-through middle can sit IN FRONT of objects
// behind it. Flood-fills inward from the borders: anything transparent that's
// reachable from an edge is "outside" and stays transparent; transparent areas
// walled off by the drawing's outline are "inside" and get filled opaque.
(function () {
  const PAPER = [252, 252, 250];   // matches --paper (#FCFCFA)
  const ALPHA_T = 128;             // below this = treated as empty

  function process(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);

    let data;
    try { data = ctx.getImageData(0, 0, w, h); }
    catch (e) { return; }           // cross-origin taint — skip silently
    const a = data.data;
    const N = w * h;
    const outside = new Uint8Array(N);
    const stack = [];

    const seed = (p) => { if (a[p * 4 + 3] < ALPHA_T && !outside[p]) { outside[p] = 1; stack.push(p); } };
    for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + (w - 1)); }

    while (stack.length) {
      const p = stack.pop();
      const x = p % w, y = (p - x) / w;
      if (x > 0)     { const q = p - 1; if (!outside[q] && a[q * 4 + 3] < ALPHA_T) { outside[q] = 1; stack.push(q); } }
      if (x < w - 1) { const q = p + 1; if (!outside[q] && a[q * 4 + 3] < ALPHA_T) { outside[q] = 1; stack.push(q); } }
      if (y > 0)     { const q = p - w; if (!outside[q] && a[q * 4 + 3] < ALPHA_T) { outside[q] = 1; stack.push(q); } }
      if (y < h - 1) { const q = p + w; if (!outside[q] && a[q * 4 + 3] < ALPHA_T) { outside[q] = 1; stack.push(q); } }
    }

    for (let p = 0; p < N; p++) {
      if (a[p * 4 + 3] < ALPHA_T && !outside[p]) {
        a[p * 4] = PAPER[0]; a[p * 4 + 1] = PAPER[1]; a[p * 4 + 2] = PAPER[2]; a[p * 4 + 3] = 255;
      }
    }
    ctx.putImageData(data, 0, 0);
    img.src = c.toDataURL("image/png");
  }

  function run() {
    document.querySelectorAll("img.fill-interior").forEach((img) => {
      if (img.complete && img.naturalWidth) process(img);
      else img.addEventListener("load", () => process(img), { once: true });
    });
  }
  if (document.readyState !== "loading") run();
  else document.addEventListener("DOMContentLoaded", run);
})();
