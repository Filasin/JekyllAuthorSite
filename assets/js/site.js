/* Tema, meni na telefonu, galerija (lightbox). */
(function () {
  "use strict";
  var root = document.documentElement;

  // Svetla / tamna tema
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Meni na telefonu
  var navBtn = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (navBtn && nav) {
    navBtn.addEventListener("click", function () {
      var open = navBtn.getAttribute("aria-expanded") === "true";
      navBtn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
  }

  // Galerija: <dialog> sa prethodnom/sledećom slikom
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  var dlg = document.getElementById("lightbox");
  if (items.length && dlg && dlg.showModal) {
    var img = dlg.querySelector("img");
    var cap = dlg.querySelector("figcaption");
    var idx = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      var a = items[idx];
      img.src = a.getAttribute("href");
      img.alt = a.dataset.caption || "";
      cap.textContent = a.dataset.caption || "";
    }
    items.forEach(function (a, i) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        show(i);
        dlg.showModal();
      });
    });
    dlg.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    dlg.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    dlg.querySelector(".lb-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") show(idx - 1);
      if (ev.key === "ArrowRight") show(idx + 1);
    });
    dlg.addEventListener("close", function () { img.removeAttribute("src"); });
  }
})();
