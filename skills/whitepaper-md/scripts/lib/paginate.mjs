// The page script. It runs inside the finished HTML file, in the reader's browser.
//
// The engine writes the report as one flat list of items inside #wp-src. This script
// moves those items onto sheets of paper (.sheet), one at a time, and measures each
// sheet as it fills. When an item does not fit, it splits paragraphs, lists, code and
// tables, or moves the item to the next sheet. Headings stay with the text after them.
//
// Then it does the second pass: it reads the sheet number of every heading, figure and
// table, writes those numbers into the table of contents, and writes "Page x of y" on
// every sheet. Each sheet is exactly one printed page, so a number in the contents is
// the page number in the PDF.
//
// paginateClient() is written as a plain function and serialised with toString() into the
// output file, so it must not use anything from outside its own body.

export function paginateClient() {
  var doc = document;
  var cfgEl = doc.getElementById('wp-cfg');
  var src = doc.getElementById('wp-src');
  var host = doc.getElementById('wp-pages');
  if (!cfgEl || !host || (!src && !window.__wpMaster)) return;
  var cfg = JSON.parse(cfgEl.textContent);
  var L = cfg.labels || {};
  // Keep a pristine copy of the source: later passes (after fonts load) start from it.
  if (!window.__wpMaster) window.__wpMaster = src.cloneNode(true);
  var work = window.__wpMaster.cloneNode(true);
  var queue = Array.prototype.slice.call(work.children);
  host.style.zoom = '';
  host.textContent = '';

  var sheets = [];
  var cur = null;
  var overflow = false;

  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function newSheet(kind) {
    var s = el('section', 'sheet sheet--' + kind);
    var body = el('div', 'sheet-body');
    var info = { el: s, body: body, kind: kind, rhr: null, pn: null, total: null };
    if (kind !== 'cover') {
      var head = el('header', 'run-head');
      head.appendChild(el('span', 'rh-l', cfg.runningTitle || ''));
      info.rhr = el('span', 'rh-r', '');
      head.appendChild(info.rhr);
      var foot = el('footer', 'run-foot');
      foot.appendChild(el('span', 'rf-l', cfg.footer || ''));
      var pg = el('span', 'rf-r');
      pg.appendChild(el('span', 'pl', L.page || 'Page'));
      pg.appendChild(doc.createTextNode(' '));
      info.pn = el('b', 'pn', '');
      pg.appendChild(info.pn);
      pg.appendChild(doc.createTextNode(' '));
      pg.appendChild(el('span', 'po', L.of || 'of'));
      pg.appendChild(doc.createTextNode(' '));
      info.total = el('b', 'pt', '');
      pg.appendChild(info.total);
      foot.appendChild(pg);
      s.appendChild(head);
      s.appendChild(foot);
    }
    s.appendChild(body);
    host.appendChild(s);
    sheets.push(info);
    return info;
  }

  function fits(body) {
    return body.scrollHeight <= body.clientHeight + 1;
  }

  function lineHeightOf(node) {
    var cs = getComputedStyle(node);
    var lh = parseFloat(cs.lineHeight);
    return lh > 0 ? lh : parseFloat(cs.fontSize) * 1.4;
  }

  // Keep the text from [0, offset) ("head") or [offset, end) ("tail") of a deep clone.
  function cutClone(node, offset, side) {
    var clone = node.cloneNode(true);
    var walker = doc.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    var pos = 0;
    var kill = [];
    var t;
    while ((t = walker.nextNode())) {
      var start = pos;
      var end = pos + t.nodeValue.length;
      pos = end;
      if (side === 'head') {
        if (start >= offset) kill.push(t);
        else if (end > offset) t.nodeValue = t.nodeValue.slice(0, offset - start);
      } else if (end <= offset) kill.push(t);
      else if (start < offset) t.nodeValue = t.nodeValue.slice(offset - start);
    }
    kill.forEach(function (n) {
      var p = n.parentNode;
      p.removeChild(n);
      while (p !== clone && !p.firstChild && !p.hasAttribute('data-keep-empty')) {
        var up = p.parentNode;
        up.removeChild(p);
        p = up;
      }
    });
    if (side === 'tail') clone.removeAttribute('id');
    return clone;
  }

  // Binary search for the largest head (1..count) that still fits on the current sheet.
  function splitUnits(count, build, minHead, minTail) {
    var lo = minHead;
    var hi = count - minTail;
    var best = 0;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      var parts = build(mid);
      cur.body.appendChild(parts.head);
      var ok = fits(cur.body);
      cur.body.removeChild(parts.head);
      if (ok) {
        best = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    return best ? build(best) : null;
  }

  function splitText(p) {
    var text = p.textContent;
    if (text.length < 160) return null;
    var cands = [];
    for (var i = 1; i < text.length - 1; i++) if (/\s/.test(text.charAt(i - 1)) && !/\s/.test(text.charAt(i))) cands.push(i);
    var lh = lineHeightOf(p);
    var lo = 0;
    var hi = cands.length - 1;
    var best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      var h = cutClone(p, cands[mid], 'head');
      cur.body.appendChild(h);
      var ok = fits(cur.body);
      cur.body.removeChild(h);
      if (ok) {
        best = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    // Keep two lines at the foot of the sheet and two at the top of the next (no orphans or widows).
    for (var guard = 0; best >= 0 && guard < 40; guard++) {
      var head = cutClone(p, cands[best], 'head');
      var tail = cutClone(p, cands[best], 'tail');
      cur.body.appendChild(head);
      var hh = head.offsetHeight;
      cur.body.removeChild(head);
      cur.body.appendChild(tail);
      var th = tail.offsetHeight;
      cur.body.removeChild(tail);
      if (hh < lh * 1.9) return null;
      if (th >= lh * 1.9) return { head: head, tail: tail };
      best--;
    }
    return null;
  }

  function splitList(list) {
    var kids = Array.prototype.slice.call(list.children);
    var isOl = list.tagName === 'OL';
    var first = isOl ? parseInt(list.getAttribute('start') || '1', 10) : 1;
    return splitUnits(kids.length, function (k) {
      var head = list.cloneNode(false);
      var tail = list.cloneNode(false);
      kids.forEach(function (li, i) {
        (i < k ? head : tail).appendChild(li.cloneNode(true));
      });
      tail.removeAttribute('id');
      if (isOl) tail.setAttribute('start', String(first + k));
      return { head: head, tail: tail };
    }, 1, 1);
  }

  function splitPre(pre) {
    var lines = pre.textContent.split('\n');
    if (lines.length < 6) return null;
    return splitUnits(lines.length, function (k) {
      var head = pre.cloneNode(false);
      var tail = pre.cloneNode(false);
      head.appendChild(el('code', '', lines.slice(0, k).join('\n')));
      tail.appendChild(el('code', '', lines.slice(k).join('\n')));
      tail.classList.add('cont');
      return { head: head, tail: tail };
    }, 3, 3);
  }

  function splitTable(box) {
    var rows = Array.prototype.slice.call(box.querySelectorAll('tbody tr'));
    if (rows.length < 4) return null;
    var capN = box.querySelector('.cap-n');
    return splitUnits(rows.length, function (k) {
      var head = box.cloneNode(true);
      var tail = box.cloneNode(true);
      head.querySelectorAll('tbody tr').forEach(function (tr, i) {
        if (i >= k) tr.parentNode.removeChild(tr);
      });
      tail.querySelectorAll('tbody tr').forEach(function (tr, i) {
        if (i < k) tr.parentNode.removeChild(tr);
      });
      tail.removeAttribute('id');
      var cap = tail.querySelector('.cap');
      if (cap) {
        cap.className = 'cap cap-cont';
        cap.textContent = '';
        cap.appendChild(el('span', 'cap-n', (capN ? capN.textContent : '') + ' (' + (L.continued || 'continued') + ')'));
      }
      return { head: head, tail: tail };
    }, 2, 2);
  }

  function split(item) {
    var tag = item.tagName;
    if (tag === 'P') return item.classList.contains('cap') ? null : splitText(item);
    if (tag === 'UL' || tag === 'OL') return splitList(item);
    if (tag === 'PRE') return splitPre(item);
    if (tag === 'DIV' && item.classList.contains('tbl')) return splitTable(item);
    return null;
  }

  function onlyKeep(body) {
    for (var i = 0; i < body.children.length; i++) if (!body.children[i].hasAttribute('data-keep')) return false;
    return true;
  }

  function put(item) {
    for (var guard = 0; guard < 600; guard++) {
      cur.body.appendChild(item);
      if (fits(cur.body)) return;
      cur.body.removeChild(item);
      var parts = split(item);
      if (parts) {
        cur.body.appendChild(parts.head);
        cur = newSheet('page');
        item = parts.tail;
        continue;
      }
      if (onlyKeep(cur.body)) {
        // A fresh sheet and it still does not fit: keep it and report the overflow.
        cur.body.appendChild(item);
        overflow = true;
        return;
      }
      var carry = [];
      while (cur.body.children.length > 1 && cur.body.lastElementChild.hasAttribute('data-keep')) {
        carry.unshift(cur.body.removeChild(cur.body.lastElementChild));
      }
      cur = newSheet('page');
      carry.forEach(function (c) {
        cur.body.appendChild(c);
      });
    }
    overflow = true;
  }

  // ---- pass one: fill the sheets
  var pendingBreak = false;
  queue.forEach(function (item) {
    if (item.getAttribute('data-kind') === 'cover') {
      var c = newSheet('cover');
      c.body.appendChild(item);
      cur = null;
      return;
    }
    if (item.classList.contains('pagebreak')) {
      pendingBreak = true;
      return;
    }
    var wants = pendingBreak || item.getAttribute('data-break') === 'before';
    pendingBreak = false;
    if (!cur || (wants && cur.body.children.length)) cur = newSheet('page');
    put(item);
  });

  // ---- pass two: running titles, page numbers, contents
  var total = sheets.length;
  var run = '';
  var pageOf = {};
  sheets.forEach(function (s, i) {
    var marks = s.body.querySelectorAll('[data-run]');
    if (marks.length) run = marks[marks.length - 1].getAttribute('data-run');
    if (s.rhr) s.rhr.textContent = run;
    if (s.pn) s.pn.textContent = String(i + 1);
    if (s.total) s.total.textContent = String(total);
    s.el.setAttribute('data-page', String(i + 1));
    var ids = s.el.querySelectorAll('[id]');
    for (var k = 0; k < ids.length; k++) if (!(ids[k].id in pageOf)) pageOf[ids[k].id] = i + 1;
  });
  var nums = host.querySelectorAll('.pg[data-for]');
  for (var n = 0; n < nums.length; n++) {
    var pg = pageOf[nums[n].getAttribute('data-for')];
    nums[n].textContent = pg ? String(pg) : '';
  }

  // The preview keeps the cover and the first chapter page; the numbers above stay true.
  if (cfg.preview) {
    var keepIdx = 0;
    var firstChap = host.querySelector('h1.chap');
    sheets.forEach(function (s, i) {
      if (firstChap && s.el.contains(firstChap)) keepIdx = i;
    });
    sheets.forEach(function (s, i) {
      if (i !== 0 && i !== keepIdx) host.removeChild(s.el);
    });
  }

  // Remove the source, so every id exists once and #links reach the sheets.
  if (src && src.parentNode) src.parentNode.removeChild(src);
  var root = doc.documentElement;
  root.setAttribute('data-pages', String(total));
  root.setAttribute('data-fit', overflow ? 'overflow' : 'ok');
  window.__wp = { pages: total, pageOf: pageOf };

  // On a small screen, scale the sheets down so the reader sees a whole page width.
  if (!cfg.preview && !window.__wpZoom) {
    window.__wpZoom = true;
    var setZoom = function () {
      var first = host.firstElementChild;
      if (!first) return;
      host.style.zoom = '';
      var w = first.offsetWidth;
      var avail = doc.documentElement.clientWidth - 24;
      host.style.zoom = w > avail ? String(avail / w) : '';
    };
    window.addEventListener('resize', setZoom);
    window.__wpSetZoom = setZoom;
  }
  if (window.__wpSetZoom) window.__wpSetZoom();
}
