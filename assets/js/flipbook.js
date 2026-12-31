/* ==========================================================================
   3D flipbook reader for the Stories page.
   Dependency-free. Pages are WebP images loaded only when needed.
   Desktop and tablet: two-page spread with a CSS 3D page turn.
   Small screens: one page at a time.
   ========================================================================== */
(function () {
  "use strict";

  var dlg = document.getElementById("reader");
  var bookEl = document.getElementById("book");
  var singleEl = document.getElementById("single-page");
  var titleEl = document.getElementById("reader-title");
  var countEl = document.getElementById("reader-count");
  var progressEl = document.getElementById("reader-progress");
  var prevBtn = dlg && dlg.querySelector('[data-action="prev"]');
  var nextBtn = dlg && dlg.querySelector('[data-action="next"]');
  var stage = dlg && dlg.querySelector(".reader-stage");

  if (!dlg || !bookEl || !singleEl || typeof dlg.showModal !== "function") {
    return; // Older browsers: the shelf still shows, the reader does not open.
  }

  var BASE = "assets/books/";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var smallScreen = window.matchMedia("(max-width: 719px)");

  var book = null;   // { slug, title, pages, ratio }
  var sheets = [];   // one element per leaf (front + back page)
  var pageImgs = []; // <img> per page index, loaded lazily
  var index = 0;     // current page index (0-based)
  var mode = "";     // "spread" or "single"
  var sheetCount = 0;
  var suppressClick = false;

  /* ---------- helpers ---------- */

  function pageUrl(i) {
    return BASE + book.slug + "/p" + (i + 1 < 10 ? "0" : "") + (i + 1) + ".webp";
  }

  // Flipped leaves in spread view: the spread that contains `index`.
  function flippedCount() {
    return Math.ceil(index / 2);
  }

  // Highest index that can be shown in spread view.
  function maxIndex() {
    return book.pages - 1;
  }

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  /* ---------- building the book ---------- */

  function makeFace(side, pageIndex) {
    var face = document.createElement("div");
    face.className = "face " + side;
    if (pageIndex < book.pages) {
      var img = document.createElement("img");
      img.alt = book.title + ", page " + (pageIndex + 1) + " of " + book.pages;
      img.decoding = "async";
      img.dataset.src = pageUrl(pageIndex);
      pageImgs[pageIndex] = img;
      face.appendChild(img);
    } else {
      face.classList.add("blank");
    }
    return face;
  }

  function buildBook() {
    bookEl.replaceChildren();
    sheets = [];
    pageImgs = [];
    sheetCount = Math.ceil(book.pages / 2);

    for (var k = 0; k < sheetCount; k++) {
      var sheet = document.createElement("div");
      sheet.className = "sheet";
      sheet.appendChild(makeFace("front", 2 * k));
      sheet.appendChild(makeFace("back", 2 * k + 1));
      sheet.addEventListener("transitionend", onTurnEnd);
      sheets.push(sheet);
      bookEl.appendChild(sheet);
    }
    layout();
  }

  // Stacking order: unturned leaves stack from the front, turned ones from the back.
  function layout() {
    var f = flippedCount();
    for (var k = 0; k < sheets.length; k++) {
      sheets[k].style.zIndex = String(k < f ? k + 1 : sheetCount - k);
    }
  }

  function onTurnEnd(event) {
    if (event.target === event.currentTarget && event.propertyName === "transform") {
      layout();
    }
  }

  /* ---------- rendering ---------- */

  function preload() {
    var center = mode === "spread" ? 2 * flippedCount() : index;
    for (var i = center - 3; i <= center + 4; i++) {
      if (i < 0 || i > maxIndex()) continue;
      var img = pageImgs[i];
      if (img && !img.getAttribute("src")) {
        img.src = img.dataset.src;
      }
    }
  }

  function setLeaves(animate) {
    var f = flippedCount();
    var current = sheets.filter(function (s) { return s.classList.contains("is-flipped"); }).length;
    var delta = f - current;
    if (delta === 0) return;

    var turnOne = animate && Math.abs(delta) === 1 && !reduceMotion.matches;
    var turning = delta > 0 ? f - 1 : f;

    if (!turnOne) bookEl.classList.add("no-anim");
    if (turnOne) sheets[turning].style.zIndex = String(2 * sheetCount + 5); // lift the leaf in motion

    for (var k = 0; k < sheets.length; k++) {
      sheets[k].classList.toggle("is-flipped", k < f);
    }

    if (!turnOne) {
      layout();
      void bookEl.offsetWidth; // flush the no-transition state
      bookEl.classList.remove("no-anim");
    }
  }

  function describe() {
    var total = book.pages;
    var text;
    if (mode === "single") {
      text = "Page " + (index + 1) + " of " + total;
    } else {
      var f = flippedCount();
      var left = 2 * f;       // 1-based number of the left page
      var right = 2 * f + 1;  // 1-based number of the right page
      if (f === 0) {
        text = "Page 1 of " + total;
      } else if (right > total) {
        text = "Page " + left + " of " + total;
      } else {
        text = "Pages " + left + "\u2013" + right + " of " + total;
      }
    }
    countEl.textContent = text;
    var shown = mode === "single" ? index + 1 : Math.min(2 * flippedCount() + 1, total);
    progressEl.style.setProperty("--progress", (shown / total * 100).toFixed(1) + "%");
  }

  function render(animate) {
    if (!book) return;

    var wanted = smallScreen.matches ? "single" : "spread";
    if (wanted !== mode) {
      mode = wanted;
      animate = false;
      bookEl.hidden = mode === "single";
      singleEl.hidden = mode !== "single";
    }

    if (mode === "spread") {
      setLeaves(animate);
      // Centre the closed book on the cover, and the finished book on the back
      var flipped = flippedCount();
      bookEl.classList.toggle("is-closed", flipped === 0);
      bookEl.classList.toggle("is-end", flipped >= Math.ceil(maxIndex() / 2));
    } else {
      singleEl.src = pageUrl(index);
      singleEl.alt = book.title + ", page " + (index + 1) + " of " + book.pages;
    }

    if (mode === "spread") {
      prevBtn.disabled = flippedCount() === 0;
      nextBtn.disabled = flippedCount() >= Math.ceil(maxIndex() / 2);
    } else {
      prevBtn.disabled = index <= 0;
      nextBtn.disabled = index >= maxIndex();
    }
    describe();
    preload();
  }

  /* ---------- navigation ---------- */

  function go(step) {
    if (!book) return;
    if (mode === "spread") {
      var f = flippedCount();
      var nf = clamp(f + step, 0, Math.ceil(maxIndex() / 2));
      index = nf === 0 ? 0 : clamp(2 * nf - 1, 0, maxIndex());
    } else {
      index = clamp(index + step, 0, maxIndex());
    }
    render(true);
  }

  function jump(target) {
    if (!book) return;
    index = clamp(target, 0, maxIndex());
    render(false);
  }

  /* ---------- opening and closing ---------- */

  function openBook(card) {
    book = {
      slug: card.dataset.slug,
      title: card.dataset.title,
      pages: parseInt(card.dataset.pages, 10),
      ratio: parseFloat(card.dataset.ratio) || 0.705
    };
    dlg.style.setProperty("--ratio", String(book.ratio));
    titleEl.textContent = book.title;
    index = 0;
    mode = "";
    buildBook();
    render(false);
    dlg.showModal();
    nextBtn.focus();
  }

  // Free the page images of the closed book
  function releaseBook() {
    if (dlg.open) return; // a new book may already be open
    book = null;
    sheets = [];
    pageImgs = [];
    bookEl.replaceChildren();
    singleEl.removeAttribute("src");
    singleEl.alt = "";
    mode = "";
  }

  function closeBook() {
    dlg.close();
    releaseBook();
  }

  // Also runs when the browser closes the dialog (Escape key)
  dlg.addEventListener("close", releaseBook);

  /* ---------- wiring ---------- */

  document.querySelectorAll(".book-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openBook(card);
    });
  });

  dlg.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.dataset.action;
    if (action === "close") closeBook();
    if (action === "prev") go(-1);
    if (action === "next") go(1);
  });

  // Click the left or right half of the book (or the single page) to turn back or forward
  function turnByHalf(el, event) {
    if (suppressClick) { suppressClick = false; return; }
    var rect = el.getBoundingClientRect();
    go(event.clientX - rect.left < rect.width / 2 ? -1 : 1);
  }
  bookEl.addEventListener("click", function (event) { turnByHalf(bookEl, event); });
  singleEl.addEventListener("click", function (event) { turnByHalf(singleEl, event); });

  // Swipe to turn pages on touch screens
  var startX = null;
  var startY = null;
  stage.addEventListener("pointerdown", function (event) {
    suppressClick = false;
    startX = event.clientX;
    startY = event.clientY;
  });
  stage.addEventListener("pointerup", function (event) {
    if (startX === null) return;
    var dx = event.clientX - startX;
    var dy = event.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      suppressClick = true;
      go(dx < 0 ? 1 : -1);
    }
  });
  stage.addEventListener("pointercancel", function () { startX = null; });

  // Keyboard: arrows, Home and End
  dlg.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jump(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jump(maxIndex());
    }
  });

  // Re-layout when the screen crosses the small-screen breakpoint
  smallScreen.addEventListener("change", function () {
    if (dlg.open && book) render(false);
  });
})();
