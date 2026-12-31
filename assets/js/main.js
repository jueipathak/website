/* ==========================================================================
   Site behaviour: mobile menu, active section, portfolio filter and lightbox.
   Dependency-free. Works without it too: every link and image still loads.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var header = document.getElementById("site-header");
  var menuBtn = document.querySelector(".menu-btn");
  var mobileMq = window.matchMedia("(max-width: 1023px)");

  function setMenu(open) {
    if (!header || !menuBtn) return;
    header.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector("span").textContent = open ? "Close" : "Menu";
  }

  if (header && menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
    header.querySelectorAll(".nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileMq.matches) setMenu(false);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- Highlight the section in view (home page) ---------- */
  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    var sections = Array.prototype.map.call(navLinks, function (a) {
      return document.querySelector(a.getAttribute("href"));
    }).filter(Boolean);

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === "#" + entry.target.id) {
            a.setAttribute("aria-current", "true");
          } else {
            a.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- Portfolio filter ---------- */
  var filterButtons = document.querySelectorAll(".filters button");
  var figures = Array.prototype.slice.call(document.querySelectorAll(".gallery figure"));
  var visible = figures.slice();

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.dataset.filter;
      filterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      visible = figures.filter(function (fig) {
        var show = filter === "all" || fig.dataset.cat === filter;
        // Hide the <li> wrapper so filtered-out items leave no empty grid cell
        fig.parentElement.hidden = !show;
        return show;
      });
    });
  });

  /* ---------- Lightbox for portfolio images ---------- */
  var lightbox = document.getElementById("lightbox");
  var gallery = document.querySelector(".gallery");
  if (!lightbox || !gallery || typeof lightbox.showModal !== "function") return;

  var lbImg = lightbox.querySelector(".lightbox-stage img");
  var lbTitle = lightbox.querySelector(".lightbox-bar p");
  var lbNext = lightbox.querySelector('[data-action="next"]');
  var current = 0;

  function showAt(i) {
    if (!visible.length) return;
    current = (i + visible.length) % visible.length;
    var fig = visible[current];
    var img = fig.querySelector("img");
    var title = fig.querySelector("figcaption").textContent.trim();
    lbImg.src = img.getAttribute("src");
    lbImg.alt = title;
    lbTitle.textContent = title + " (" + (current + 1) + " of " + visible.length + ")";
  }

  gallery.addEventListener("click", function (event) {
    var btn = event.target.closest(".thumb");
    if (!btn) return;
    var index = visible.indexOf(btn.closest("figure"));
    if (index < 0) return;
    showAt(index);
    lightbox.showModal();
    lbNext.focus();
  });

  lightbox.addEventListener("click", function (event) {
    var action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "close") lightbox.close();
    if (action.dataset.action === "prev") showAt(current - 1);
    if (action.dataset.action === "next") showAt(current + 1);
  });

  lightbox.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") showAt(current + 1);
    if (event.key === "ArrowLeft") showAt(current - 1);
  });
})();
