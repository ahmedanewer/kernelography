/* The author mark, cut into silicon: a chip package with pin rows and a die,
   with the name etched into the die and the title set under it in the same
   letterspaced treatment the brand subtitle uses. Pure SVG: scales, prints,
   works in both themes. */
(function () {
  var NAME = 'AHMED ANWER';
  var TITLE = 'BUSINESS CYBER SECURITY & AI ENGINEER';

  function pinsH(x, y, w, h, count) {
    var out = '', step = w / (count + 1), i;
    for (i = 0; i < count; i++) {
      out += '<rect x="' + (x + step * (i + 1) - 2.6) + '" y="' + y + '" width="5.2" height="' + h + '" rx="1.2" fill="url(#kp-gold)"/>';
    }
    return out;
  }
  function pinsV(x, y, w, h, count) {
    var out = '', step = h / (count + 1), i;
    for (i = 0; i < count; i++) {
      out += '<rect x="' + x + '" y="' + (y + step * (i + 1) - 2.6) + '" width="' + w + '" height="5.2" rx="1.2" fill="url(#kp-gold)"/>';
    }
    return out;
  }
  function traces() {
    var out = '', i, y;
    for (i = 0; i < 6; i++) {
      y = 44 + i * 24;
      out += '<path d="M6 ' + y + ' H' + (14 + i * 2) + '"/>';
      out += '<path d="M' + (406 + i * 2) + ' ' + y + ' H' + (414 + i * 2) + '"/>';
    }
    return out;
  }

  window.KS = window.KS || {};
  window.KS.die = {
    name: NAME,
    title: TITLE,
    svg: function () {
      var s = '';
      s += '<svg class="die" viewBox="0 0 420 200" role="img" aria-label="' + NAME + ' — ' + TITLE + '">';
      s += '<defs>';
      s += '<linearGradient id="kp-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efd39b"/><stop offset=".45" stop-color="#a8813c"/><stop offset="1" stop-color="#f6e2b4"/></linearGradient>';
      s += '<linearGradient id="kp-pkg" x1="0" y1="0" x2=".65" y2="1"><stop offset="0" stop-color="#1b2230"/><stop offset=".55" stop-color="#10151e"/><stop offset="1" stop-color="#0a0e14"/></linearGradient>';
      s += '<linearGradient id="kp-die" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10333f"/><stop offset=".5" stop-color="#111a2f"/><stop offset="1" stop-color="#1e1440"/></linearGradient>';
      s += '<linearGradient id="kp-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>';
      s += '</defs>';
      s += '<g stroke="url(#kp-edge)" stroke-width="1.4" fill="none" opacity=".7">' + traces() + '</g>';
      s += '<rect x="20" y="18" width="380" height="164" rx="11" fill="url(#kp-pkg)" stroke="#2c3644" stroke-width="1.2"/>';
      s += '<rect x="20.6" y="18.6" width="378.8" height="162.8" rx="11" fill="none" stroke="url(#kp-edge)" stroke-width="1" opacity=".45"/>';
      s += pinsH(40, 6, 340, 13, 20);
      s += pinsH(40, 181, 340, 13, 20);
      s += pinsV(7, 36, 13, 128, 6);
      s += pinsV(400, 36, 13, 128, 6);
      s += '<rect x="44" y="40" width="332" height="120" rx="4" fill="url(#kp-die)" stroke="#243243" stroke-width="1"/>';
      s += '<path d="M44 40h332v12H44z" fill="#ffffff" opacity=".045"/>';
      s += '<circle cx="57" cy="53" r="3" fill="#22d3ee" opacity=".85"/>';
      s += '<text x="352" y="52" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="8" letter-spacing="1.6" fill="#6d829b">DN</text>';
      s += '<text x="210" y="97.4" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="25" letter-spacing="3.6" fill="#04070c" opacity=".9">' + NAME + '</text>';
      s += '<text x="210" y="95.4" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="25" letter-spacing="3.6" fill="#e6eff9">' + NAME + '</text>';
      s += '<text x="210" y="127" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="10.5" letter-spacing="1.3" fill="#cfdaea" opacity=".92">' + TITLE + '</text>';
      s += '</svg>';
      return s;
    }
  };
})();
