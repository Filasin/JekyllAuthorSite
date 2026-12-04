/* Porudžbina knjiga: zbir, validacija, slanje (Web3Forms) i TEST režim. */
(function () {
  "use strict";
  var form = document.getElementById("order-form");
  if (!form) return;

  var isTest = form.dataset.test === "true";
  var currency = form.dataset.currency || "RSD";
  var shipping = [];
  try { shipping = JSON.parse(form.dataset.shipping || "[]"); } catch (e) {}
  var rows = Array.prototype.slice.call(form.querySelectorAll(".order-book"));
  var result = document.getElementById("order-result");
  var errBooks = document.getElementById("err-books");
  var errMany = document.getElementById("err-many");
  var maxBooks = parseInt(form.dataset.maxBooks, 10) || 99;

  function fmt(n) { return n.toLocaleString("sr-RS") + " " + currency; }
  function qtyOf(row) {
    var v = parseInt(row.querySelector("input").value, 10);
    return isNaN(v) || v < 0 ? 0 : Math.min(v, 50);
  }
  function shippingFor(count) {
    if (count === 0) return 0;
    for (var i = 0; i < shipping.length; i++) {
      if (count <= shipping[i].max_books) return shipping[i].price;
    }
    return shipping.length ? shipping[shipping.length - 1].price : 0;
  }
  function totals() {
    var count = 0, books = 0, lines = [];
    rows.forEach(function (row) {
      var q = qtyOf(row), price = parseInt(row.dataset.price, 10) || 0;
      if (q > 0) {
        count += q; books += q * price;
        lines.push(row.dataset.title + " × " + q + " = " + fmt(q * price));
      }
    });
    var ship = shippingFor(count);
    return { count: count, books: books, ship: ship, total: books + ship, lines: lines };
  }
  function render() {
    var t = totals();
    document.getElementById("sum-books").textContent = fmt(t.books);
    var tooMany = t.count > maxBooks;
    document.getElementById("sum-shipping").textContent = !t.count ? "—" : tooMany ? "po dogovoru" : fmt(t.ship);
    document.getElementById("sum-total").textContent = tooMany ? "—" : fmt(t.total);
    if (errMany) errMany.hidden = !tooMany;
    if (t.count > 0) errBooks.hidden = true;
    return t;
  }

  // Dugmad + / −
  rows.forEach(function (row) {
    var input = row.querySelector("input");
    row.querySelectorAll(".qty-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        input.value = Math.max(0, Math.min(50, qtyOf(row) + parseInt(btn.dataset.step, 10)));
        render();
      });
    });
    input.addEventListener("input", render);
  });

  // ?knjiga=slug popunjava 1 primerak
  var pre = new URLSearchParams(location.search).get("knjiga");
  if (pre) {
    rows.forEach(function (row) { if (row.dataset.slug === pre) row.querySelector("input").value = 1; });
  }
  render();

  function showResult(kind, html) {
    result.className = "order-result " + kind;
    result.innerHTML = html;
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var t = render();
    var ok = true;
    if (t.count === 0) { errBooks.hidden = false; ok = false; }
    if (t.count > maxBooks) ok = false;
    form.querySelectorAll("input[required], textarea[required]").forEach(function (el) {
      var valid = el.checkValidity();
      el.setAttribute("aria-invalid", valid ? "false" : "true");
      if (!valid) ok = false;
    });
    if (!ok) {
      var first = form.querySelector("[aria-invalid=true]") || errBooks;
      if (first && first.focus) first.focus();
      showResult("is-error", "Proverite označena polja i izaberite bar jednu knjigu.");
      return;
    }

    var summary = t.lines.join("\n") +
      "\nPoštarina: " + fmt(t.ship) +
      "\nUKUPNO (pouzećem): " + fmt(t.total);
    form.elements.porudzbina.value = summary;

    var summaryHtml = "<pre>" + esc(summary) + "</pre>";
    if (isTest) {
      showResult("is-test", "<strong>TEST režim</strong> — porudžbina nije poslata. Ovako bi izgledala:" + summaryHtml);
      return;
    }

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Šaljem…";
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.success) throw new Error(res.message || "Greška");
      form.reset(); render();
      showResult("is-ok", "<strong>Hvala! Porudžbina je primljena.</strong> Uskoro ćemo vas kontaktirati radi potvrde." + summaryHtml);
    }).catch(function () {
      var mail = form.dataset.email;
      showResult("is-error", "Slanje nije uspelo. Molimo pošaljite porudžbinu na " +
        '<a href="mailto:' + mail + "?subject=Porud%C5%BEbina%20knjiga&body=" + encodeURIComponent(summary) + '">' + mail + "</a>." + summaryHtml);
    }).then(function () {
      btn.disabled = false; btn.textContent = "Pošalji porudžbinu";
    });
  });
})();
