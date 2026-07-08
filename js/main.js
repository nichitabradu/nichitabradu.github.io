// Keep the footer year current
document.getElementById("year").textContent = new Date().getFullYear();

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Stat band count-up ----------
// Final numbers are already in the HTML, so with JS off (or reduced motion) nothing is lost.
if (!reducedMotion) {
  document.querySelectorAll(".stat dd").forEach(function (dd) {
    var target = parseInt(dd.textContent, 10);
    if (isNaN(target)) return;
    var digits = dd.textContent.trim().length;
    var start = performance.now() + 1100; // sync with the band's rise delay
    var duration = 900;

    function tick(now) {
      var t = Math.min(Math.max((now - start) / duration, 0), 1);
      var eased = 1 - Math.pow(1 - t, 3);
      dd.textContent = String(Math.round(eased * target)).padStart(digits, "0");
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// ---------- Headline decode ----------
// Each line resolves from cipher glyphs into the real text, staggered like the CSS rise.
if (!reducedMotion) {
  var GLYPHS = "#/\\<>[]{}=+*!?10";
  document.querySelectorAll(".h1-line").forEach(function (line, i) {
    var el = line.querySelector("em") || line;
    var text = el.textContent;
    var start = performance.now() + 150 + i * 150; // match rise delays
    var duration = 620;

    function frame(now) {
      var t = Math.min(Math.max((now - start) / duration, 0), 1);
      var settled = Math.floor(t * text.length);
      var out = text.slice(0, settled);
      for (var j = settled; j < text.length; j++) {
        out += text[j] === " " || text[j] === "." ? text[j] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

// ---------- Terminal typing ----------
// The full session is pre-rendered in the HTML (works with JS off); with motion
// allowed we clear it and replay it as a typed session.
(function () {
  var term = document.getElementById("term");
  if (!term || reducedMotion) return;

  var finalNodes = Array.prototype.slice.call(term.childNodes);
  term.style.minHeight = term.offsetHeight + "px"; // no layout shift while typing
  term.textContent = "";

  var CHAR_MS = 26; // typing speed for commands
  var OUT_MS = 90; // delay per output line
  var queue = [];

  // Rebuild the transcript: prompts+commands get typed, output lines appear
  // line-by-line. Newlines already live in the text nodes between spans, and
  // the pre-rendered cursor is skipped (the replay brings its own).
  finalNodes.forEach(function (node) {
    if (node.nodeType === 1 && node.classList.contains("t-cursor")) return;
    if (node.nodeType === 1 && node.classList.contains("t-prompt")) {
      queue.push({ kind: "prompt", node: node.cloneNode(true) });
    } else if (node.nodeType === 3) {
      // text after a prompt = the command itself (plus trailing newline)
      queue.push({ kind: "type", text: node.textContent });
    } else if (node.nodeType === 1) {
      queue.push({ kind: "line", node: node.cloneNode(true) });
    }
  });

  var cursor = document.createElement("span");
  cursor.className = "t-cursor";
  cursor.textContent = "█";

  function place(nodeOrText) {
    if (cursor.parentNode) term.removeChild(cursor);
    if (typeof nodeOrText === "string") {
      term.appendChild(document.createTextNode(nodeOrText));
    } else {
      term.appendChild(nodeOrText);
    }
    term.appendChild(cursor);
  }

  var i = 0;
  function step() {
    if (i >= queue.length) return; // final cursor stays blinking
    var item = queue[i++];

    if (item.kind === "prompt") {
      place(item.node);
      setTimeout(step, 260);
    } else if (item.kind === "type") {
      var text = item.text;
      var k = 0;
      var textNode = document.createTextNode("");
      place(textNode);
      (function typeChar() {
        if (k < text.length) {
          textNode.textContent += text[k++];
          setTimeout(typeChar, text[k - 1] === "\n" ? 180 : CHAR_MS);
        } else {
          setTimeout(step, 120);
        }
      })();
    } else {
      place(item.node);
      setTimeout(step, OUT_MS);
    }
  }

  setTimeout(step, 1500); // start after the hero settles
})();
