/* Original flat artwork drawn for Oya Market. */
(function () {
  const SHAPE = {
    circle: '<circle cx="50" cy="50" r="40"/>',
    triangle: '<path d="M50 9 93 86H7Z"/>',
    cross: '<path d="M35 8h30v27h27v30H65v27H35V65H8V35h27Z"/>',
    square: '<rect x="13" y="13" width="74" height="74" rx="3"/>',
    star: '<path d="M50 5l11.8 30.600L94.5 37.5 69 58.2 77.5 90 50 72.200 22.500 90 31 58.2 5.500 37.5l32.7-1.900Z"/>',
  };
  const shape = (s, cls) => `<svg class="${cls || 'shp'}" viewBox="0 0 100 100" aria-hidden="true">${SHAPE[s]}</svg>`;
  const ink = '#1d1420';
  const face = (bg, body) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${body}</svg>`;
  const eyes = (y, dx, lid) => lid
    ? `<path d="M${50 - dx - 5} ${y}h10M${50 + dx - 5} ${y}h10" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${50 - dx + 1}" cy="${y + 2}" r="2.200" fill="${ink}"/><circle cx="${50 + dx + 1}" cy="${y + 2}" r="2.200" fill="${ink}"/>`
    : `<circle cx="${50 - dx}" cy="${y}" r="3.100" fill="${ink}"/><circle cx="${50 + dx}" cy="${y}" r="3.100" fill="${ink}"/>`;
  const FACE = {
    tobi: face('#0f9d8f',
      '<path d="M18 100c2-20 15-27 32-27s30 7 32 27Z" fill="#f4f1ea"/><path d="M42 62h16v15c-4 6-12 6-16 0Z" fill="#7a4127"/>' +
      '<circle cx="28" cy="48" r="6" fill="#8d4c2f"/><circle cx="72" cy="48" r="6" fill="#8d4c2f"/><ellipse cx="50" cy="47" rx="22" ry="25" fill="#8d4c2f"/>' +
      `<path d="M27 40V14h46v26c-5-8-8-10-10-12H37c-3 2-6 4-10 12Z" fill="${ink}"/>` + eyes(46, 9) +
      `<path d="M37 57c5 12 21 12 26 0Z" fill="#fff" stroke="${ink}" stroke-width="2.200" stroke-linejoin="round"/>`),
    ronke: face('#e0452c',
      '<path d="M16 100c3-20 17-26 34-26s31 6 34 26Z" fill="#1f2a6b"/><path d="M43 62h14v15c-3 5-11 5-14 0Z" fill="#87462c"/>' +
      '<ellipse cx="50" cy="50" rx="21" ry="24" fill="#9a5434"/>' +
      '<path d="M27 42C20 22 32 14 44 17 46 6 66 4 72 14c14 0 14 18 2 27-6-10-13-13-24-13s-18 4-23 14Z" fill="#f4f1ea"/><path d="M33 27c12-9 26-8 38 1M46 18c8 1 17 6 24 16" fill="none" stroke="#1f2a6b" stroke-width="3"/>' +
      eyes(49, 9) + `<path d="M36 42l11-2M55 38l11 4" stroke="${ink}" stroke-width="2.400" stroke-linecap="round"/><path d="M41 63c6 3 13 2 19-4" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` +
      '<circle cx="28" cy="62" r="5" fill="none" stroke="#f4f1ea" stroke-width="2.500"/><circle cx="72" cy="62" r="5" fill="none" stroke="#f4f1ea" stroke-width="2.500"/>'),
    etim: face('#27408f',
      '<path d="M12 100c3-22 19-28 38-28s35 6 38 28Z" fill="#123d32"/><path d="M38 74l12 14 12-14" fill="none" stroke="#f4f1ea" stroke-width="3"/>' +
      '<circle cx="27" cy="50" r="6" fill="#6f3820"/><circle cx="73" cy="50" r="6" fill="#6f3820"/><ellipse cx="50" cy="49" rx="23" ry="25" fill="#754025"/>' +
      `<path d="M28 54c1 22 12 28 22 28s21-6 22-28c-6 8-10 8-13 7-3-4-15-4-18 0-3 1-7 1-13-7Z" fill="#e9e6df"/>` +
      `<path d="M29 30c0-28 42-28 42 0Z" fill="${ink}"/><rect x="18" y="28" width="64" height="7" rx="3.500" fill="${ink}"/><rect x="30" y="23" width="40" height="5" fill="#e0452c"/>` +
      eyes(46, 10) + `<g fill="none" stroke="${ink}" stroke-width="2.200"><circle cx="40" cy="46" r="8"/><circle cx="60" cy="46" r="8"/><path d="M48 46h4"/></g><path d="M43 68h14" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`),
    ekaette: face('#8d1f4f',
      '<path d="M14 100c4-22 18-27 36-27s32 5 36 27Z" fill="#0e6f68"/><path d="M42 62h16v16c-4 6-12 6-16 0Z" fill="#7a3f26"/>' +
      '<circle cx="50" cy="16" r="13" fill="#b9b4b4"/><ellipse cx="50" cy="48" rx="23" ry="26" fill="#86472c"/>' +
      '<path d="M26 50C20 8 80 8 74 50c-4-18-10-22-24-22s-20 4-24 22Z" fill="#cbc7c6"/><path d="M34 24c5 3 8 8 8 8M50 17v12M66 24c-5 3-8 8-8 8" stroke="#8f8a8c" stroke-width="2.200" fill="none"/>' +
      eyes(47, 10, true) + `<path d="M42 63c5 3 11 3 16 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` +
      '<g fill="#e4472b"><circle cx="35" cy="75" r="4.500"/><circle cx="42" cy="81" r="4.500"/><circle cx="50" cy="83" r="4.500"/><circle cx="58" cy="81" r="4.500"/><circle cx="65" cy="75" r="4.500"/></g>' +
      '<circle cx="27" cy="62" r="3.500" fill="#e4472b"/><circle cx="73" cy="62" r="3.500" fill="#e4472b"/>'),
  };
  window.Art = { shape, face: (k) => FACE[k] };
})();
