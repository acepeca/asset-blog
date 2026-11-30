/*!
 * footnote.js untuk aceppp.net (Carpe diem) — versi ringan
 * Dipanggil dari template Blogger lewat jsDelivr:
 *   https://cdn.jsdelivr.net/gh/acepeca/asset-blog/f.js
 *
 * Cara menulis di Compose:
 *   Kalimat biasa[f]Isi catatan kaki.[/f] lalu kalimat berlanjut.
 *
 * Bedanya dengan versi lama: tidak lagi menulis ulang innerHTML seluruh
 * postingan. Hanya node teks yang berisi [f]/[/f] yang disentuh, jadi
 * gambar, iframe (YouTube, dll.) dan elemen lain tidak dibuat ulang
 * → tidak reload, tidak berkedip, dan jauh lebih ringan.
 * Isi di dalam <pre>, <code>, <script>, <style>, <textarea> tidak diubah.
 */
(function () {
  var SKIP = /^(PRE|CODE|SCRIPT|STYLE|TEXTAREA)$/;
  var HAS = /\[\/?f\]/i;
  var MARK = /\[\/?f\]/gi;

  var CSS =
    '.post-body sup.fn-ref{font-size:.7em;line-height:0;vertical-align:super;margin-left:1px}' +
    '.post-body sup.fn-ref a,.post-body sup.fn-ref a:visited{color:#0000EE;text-decoration:none}' +
    '.post-body sup.fn-ref a:hover{text-decoration:underline}' +
    '.post-body .footnotes{margin-top:2.5em;font-size:15px;line-height:1.6;color:#000}' +
    '.post-body .footnotes .fn-title{margin:0 0 .6em;font-weight:bold}' +
    '.post-body .footnotes ol{margin:0;padding-left:1.6em}' +
    '.post-body .footnotes li{margin:0 0 .4em;color:#000}' +
    '.post-body .footnotes li::marker{color:#000}' +
    '.post-body .footnotes a.fn-back,.post-body .footnotes a.fn-back:visited{color:#0000EE;text-decoration:underline;margin-left:4px}' +
    '@keyframes fnfade{0%{background:#E6E6E6}100%{background:transparent}}' +
    '.post-body .footnotes li:target,.post-body sup.fn-ref:target{animation:fnfade 2s ease-out}';
  var cssDone = false;
  function addCss() {
    // Lewati jika CSS sudah dipindah ke template (tandai <html class="fn-css">)
    if (cssDone || document.documentElement.className.indexOf('fn-css') > -1) return;
    var st = document.createElement('style');
    st.appendChild(document.createTextNode(CSS));
    document.head.appendChild(st);
    cssDone = true;
  }

  // Kumpulkan penanda [f] / [/f] sebagai node teks tersendiri, urut dokumen
  function findMarkers(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) return SKIP.test(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        return HAS.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var texts = [], t;
    while ((t = walker.nextNode())) texts.push(t);

    var out = [];
    for (var i = 0; i < texts.length; i++) {
      t = texts[i];
      var s = t.nodeValue, m, pos = [];
      MARK.lastIndex = 0;
      while ((m = MARK.exec(s))) pos.push([m.index, m[0].length, m[0].charAt(1) === '/']);
      var local = [];
      // pecah dari belakang supaya indeks di depan tetap valid
      for (var j = pos.length - 1; j >= 0; j--) {
        var mk = t.splitText(pos[j][0]);
        mk.splitText(pos[j][1]);
        local.unshift({ node: mk, close: pos[j][2] });
      }
      out = out.concat(local);
    }
    return out;
  }

  function trimFrag(frag) {
    var a = frag.firstChild, b = frag.lastChild;
    if (a && a.nodeType === 3) a.nodeValue = a.nodeValue.replace(/^\s+/, '');
    if (b && b.nodeType === 3) b.nodeValue = b.nodeValue.replace(/\s+$/, '');
  }

  var bodies = document.querySelectorAll('.post-body');
  for (var p = 0; p < bodies.length; p++) {
    var body = bodies[p];
    if (!/\[f\]/i.test(body.textContent)) continue;

    var marks = findMarkers(body);
    var id = 'p' + (p + 1);
    var notes = [];
    var open = null;

    for (var k = 0; k < marks.length; k++) {
      var mk = marks[k];
      if (!mk.close) { if (!open) open = mk.node; continue; } // [f] di dalam catatan dibiarkan
      if (!open) continue;                                      // [/f] tanpa pasangan dibiarkan

      var r = document.createRange();
      r.setStartAfter(open);
      r.setEndBefore(mk.node);
      var frag = r.extractContents();
      trimFrag(frag);

      var n = notes.length + 1;
      var sup = document.createElement('sup');
      sup.className = 'fn-ref';
      sup.id = 'fnref-' + id + '-' + n;
      var a = document.createElement('a');
      a.href = '#fn-' + id + '-' + n;
      a.textContent = '[' + n + ']';
      sup.appendChild(a);

      open.parentNode.replaceChild(sup, open);
      mk.node.parentNode.removeChild(mk.node);
      notes.push(frag);
      open = null;
    }
    if (!notes.length) continue;
    addCss();

    // Susun daftar di luar DOM, lalu tempel sekali saja
    var box = document.createElement('div');
    box.className = 'footnotes';
    var title = document.createElement('p');
    title.className = 'fn-title';
    title.textContent = 'Footnotes:';
    var ol = document.createElement('ol');
    for (var i = 0; i < notes.length; i++) {
      var n2 = i + 1;
      var li = document.createElement('li');
      li.id = 'fn-' + id + '-' + n2;
      li.appendChild(notes[i]);
      li.appendChild(document.createTextNode(' '));
      var back = document.createElement('a');
      back.className = 'fn-back';
      back.href = '#fnref-' + id + '-' + n2;
      back.title = 'Kembali';
      back.textContent = '↩︎';
      li.appendChild(back);
      ol.appendChild(li);
    }
    box.appendChild(title);
    box.appendChild(ol);
    body.appendChild(box);
  }
})();
