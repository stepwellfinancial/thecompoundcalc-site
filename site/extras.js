/* extras.js: additions that read the page and never change a number. Loaded after app.js on every page.
 *
 *   1. A sentence at the top of the results that restates the inputs and the final balance.
 *   2. Clearer messages under a number field when the text cannot be read (display only; calc.js
 *      validate and its messages are unchanged, and the range messages are left as they are).
 *   3. Copy and CSV download of the year by year table, written from the table's own cells.
 *   4. Opens the table for printing (the rules are in print.css).
 *
 * No calculation here: the final balance is the text already shown in the first tile, and the inputs are
 * read with the same reader the page uses (CompoundCalc.parseAmount). Nothing is stored, sent or tracked. */
(function () {
  "use strict";
  var C = window.CompoundCalc;
  var form = document.getElementById("calc-form");
  if (!C || !form) return;
  function $(id) { return document.getElementById(id); }

  /* 1. Result sentence. */
  var whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  function dollars(n) { return (Math.floor(n) === n ? whole : cents).format(n); }
  var results = document.querySelector(".results");
  var label = results && results.querySelector(".label");
  var sentence = document.createElement("p");
  sentence.id = "out-sentence";
  sentence.className = "result-sentence";
  sentence.hidden = true;
  if (label) label.parentNode.insertBefore(sentence, label.nextSibling);

  function buildSentence() {
    var tile = $("out-final");
    if (!results || !tile || !label) return;
    var shown = tile.textContent;
    // An error or a half-finished screen shows "$...": no sentence, so none can disagree with the tiles.
    if (results.classList.contains("stale") || !/^\$[\d,]+\.\d\d$/.test(shown)) { sentence.hidden = true; sentence.textContent = ""; return; }
    var p = C.parseAmount(form.elements.principal.value, true);
    var m = C.parseAmount(form.elements.monthly.value, true);
    var r = C.parseAmount(form.elements.ratePct.value, false);
    var y = C.parseAmount(form.elements.years.value, true);
    // A field being typed (such as "250,") keeps the last result on screen; keep the last sentence with it.
    if (isNaN(p) || isNaN(m) || isNaN(r) || isNaN(y)) return;
    var when = form.querySelector('input[name="timing"]:checked').value === "start" ? "at the start of each month" : "at the end of each month";
    var how = form.elements.frequency.value;
    var start;
    if (p > 0 && m > 0) start = dollars(p) + " to start, plus " + dollars(m) + " " + when;
    else if (p > 0) start = dollars(p) + " with no monthly additions";
    else if (m > 0) start = dollars(m) + " " + when + ", with no starting balance";
    else start = "$0 to start and no monthly additions";
    sentence.textContent = start + ", at " + r + "% a year compounded " + how + ", grows to " + shown + " in " + y + (y === 1 ? " year." : " years.");
    sentence.hidden = false;
  }

  /* 2. Clearer messages for unreadable text. Only the exact message "Enter a number." is replaced. */
  var EXAMPLE = { principal: "10,000", monthly: "100", ratePct: "5", years: "10" };
  function fixError(k) {
    var el = $(k + "-err");
    if (!el || el.textContent !== "Enter a number.") return;
    var text = form.elements[k].value.replace(/\s/g, "");
    var state = C.classifyAmount(text, k !== "ratePct");
    var eg = EXAMPLE[k];
    if (text === "") el.textContent = "Enter a number, like " + eg + ".";
    else if (state === "partial") el.textContent = "This number looks unfinished. Write it like " + eg + ".";
    else el.textContent = "Use digits only, like " + eg + ". Letters are not accepted.";
  }

  /* 3. Copy and download the table. */
  var NUMBER = /^-?\d+(\.\d+)?$/;
  var tableStatus = $("table-status");
  function say(text) { if (tableStatus) tableStatus.textContent = text; }
  function tableData() {
    var head = [].map.call(document.querySelectorAll("#table-details thead th"), function (th) { return th.textContent.trim(); });
    var rows = [].map.call(document.querySelectorAll("#out-table tr"), function (tr) {
      return [].map.call(tr.children, function (td) { return td.textContent.replace(/[$,\s]/g, ""); });
    });
    if (!rows.length) return { error: "There is no table to copy. Fix the highlighted field first." };
    // Only plain numbers go into the file, so a spreadsheet can total them and no text can act as a formula.
    var ok = rows.every(function (r) { return r.length === head.length && r.every(function (c) { return NUMBER.test(c); }); });
    return ok ? { head: head, rows: rows } : { error: "The table could not be read. Try changing a number and try again." };
  }
  var copyBtn = $("copy-table"), csvBtn = $("download-csv");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var d = tableData(), nav = window.navigator;
    if (d.error) { say(d.error); return; }
    var text = [d.head.join("\t")].concat(d.rows.map(function (r) { return r.join("\t"); })).join("\n") + "\n";
    function blocked() { say("Copy was blocked by the browser. Use Download CSV instead."); }
    if (!nav || !nav.clipboard || !nav.clipboard.writeText) return blocked();
    try { nav.clipboard.writeText(text).then(function () { say("Table copied. Paste it into a spreadsheet."); }, blocked); } catch (e) { blocked(); }
  });
  if (csvBtn) csvBtn.addEventListener("click", function () {
    var d = tableData();
    if (d.error) { say(d.error); return; }
    var text = [d.head.map(function (h) { return '"' + h.replace(/"/g, '""') + '"'; }).join(",")]
      .concat(d.rows.map(function (r) { return r.join(","); })).join("\r\n") + "\r\n";
    var url = window.URL.createObjectURL(new window.Blob([text], { type: "text/csv;charset=utf-8" }));
    var a = document.createElement("a");
    a.href = url; a.download = "compound-interest-year-by-year.csv";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
    say("CSV downloaded.");
  });

  /* 4. Print: the table opens for the printout and returns to how it was. */
  var details = $("table-details"), wasOpen = false;
  window.addEventListener("beforeprint", function () { if (details) { wasOpen = details.open; details.open = true; } });
  window.addEventListener("afterprint", function () { if (details) details.open = wasOpen; });

  /* Hooks: app.js rewrites the summary line, the first tile and each message on every update, so watching
   * those elements is enough. Writing to the sentence, to the table-tools status or to a message only when its
   * text differs keeps these watchers from calling themselves. */
  if (window.MutationObserver) {
    var opts = { childList: true, characterData: true, subtree: true };
    [$("out-summary"), $("out-final")].forEach(function (el) { if (el) new window.MutationObserver(buildSentence).observe(el, opts); });
    Object.keys(EXAMPLE).forEach(function (k) {
      var el = $(k + "-err");
      if (el) new window.MutationObserver(function () { fixError(k); }).observe(el, opts);
    });
    var body = $("out-table");
    if (body) new window.MutationObserver(function () { say(""); }).observe(body, { childList: true });
  }
  buildSentence();
  Object.keys(EXAMPLE).forEach(fixError);
})();
