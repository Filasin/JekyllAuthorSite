/* Latinica ⇄ ćirilica za srpske strane.
   Preskače: [translate=no], [lang=en], kod, polja za unos, e-mail adrese i linkove (URL-ove). */
(function () {
  "use strict";
  var KEY = "pismo";
  var btn = document.getElementById("pismo-toggle");
  if (!btn) return;

  var L2C = {
    "A":"А","B":"Б","V":"В","G":"Г","D":"Д","Đ":"Ђ","E":"Е","Ž":"Ж","Z":"З","I":"И","J":"Ј","K":"К","L":"Л",
    "M":"М","N":"Н","O":"О","P":"П","R":"Р","S":"С","T":"Т","Ć":"Ћ","U":"У","F":"Ф","H":"Х","C":"Ц","Č":"Ч","Š":"Ш",
    "a":"а","b":"б","v":"в","g":"г","d":"д","đ":"ђ","e":"е","ž":"ж","z":"з","i":"и","j":"ј","k":"к","l":"л",
    "m":"м","n":"н","o":"о","p":"п","r":"р","s":"с","t":"т","ć":"ћ","u":"у","f":"ф","h":"х","c":"ц","č":"ч","š":"ш"
  };
  var DIGRAPH = { "Lj":"Љ","LJ":"Љ","lj":"љ","Nj":"Њ","NJ":"Њ","nj":"њ","Dž":"Џ","DŽ":"Џ","dž":"џ" };
  var SKIP = { SCRIPT:1, STYLE:1, CODE:1, PRE:1, TEXTAREA:1, INPUT:1, SELECT:1, OPTION:1 };
  var TOKEN = /(\S+@\S+\.\S+|https?:\/\/\S+|www\.\S+)/;

  function toCyr(text) {
    return text.split(TOKEN).map(function (part, i) {
      if (i % 2 === 1) return part; // e-mail / URL ostaje latinicom
      return part
        .replace(/Lj|LJ|lj|Nj|NJ|nj|Dž|DŽ|dž/g, function (m) { return DIGRAPH[m]; })
        .replace(/[A-Za-zĐđŽžĆćČčŠš]/g, function (ch) { return L2C[ch] || ch; });
    }).join("");
  }

  var originals = new Map(); // tekstualni čvor -> latinica
  function skip(el) {
    return SKIP[el.nodeName] || el.getAttribute("translate") === "no" ||
      (el.getAttribute("lang") || "").indexOf("en") === 0;
  }
  function walk(node, fn) {
    for (var c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) fn(c);
      else if (c.nodeType === 1 && !skip(c)) walk(c, fn);
    }
  }
  function apply(mode) {
    var scopes = document.querySelectorAll(".site-header, main, .site-footer");
    scopes.forEach(function (scope) {
      walk(scope, function (t) {
        if (mode === "cyr") {
          if (!originals.has(t)) originals.set(t, t.nodeValue);
          t.nodeValue = toCyr(originals.get(t));
        } else if (originals.has(t)) {
          t.nodeValue = originals.get(t);
        }
      });
    });
    // atributi alt / aria-label / placeholder na slikama i dugmadima nisu bitni za čitanje — ostaju latinicom
    document.documentElement.lang = mode === "cyr" ? "sr-Cyrl" : "sr-Latn";
    btn.textContent = mode === "cyr" ? "Latinica" : "Ћирилица";
    btn.setAttribute("aria-pressed", mode === "cyr" ? "true" : "false");
    try { localStorage.setItem(KEY, mode); } catch (e) {}
  }

  var mode = "lat";
  try { mode = localStorage.getItem(KEY) === "cyr" ? "cyr" : "lat"; } catch (e) {}
  if (mode === "cyr") apply("cyr");
  btn.addEventListener("click", function () {
    mode = mode === "cyr" ? "lat" : "cyr";
    apply(mode);
  });
  // Rezultat porudžbine se upisuje kasnije — prevedi ga ako je ćirilica uključena
  var res = document.getElementById("order-result");
  if (res && window.MutationObserver) {
    new MutationObserver(function () { if (mode === "cyr") apply("cyr"); }).observe(res, { childList: true, subtree: true });
  }
})();
