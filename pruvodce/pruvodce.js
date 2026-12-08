// Průvodce: menu na úzkém okně, hledání ve slovníčku a zvýraznění kapitoly v obsahu.
// Bez JavaScriptu je slovníček vidět (další pojmy po rozbalení) a obsah funguje jako běžné odkazy.
(() => {
  'use strict';

  // menu na úzkém okně jako na hlavní stránce: zavře ho odkaz, Escape i odchod fokusu mimo hlavičku
  const hlava = document.getElementById('hlava');
  const menuBtn = hlava.querySelector('.menu-btn');
  const setMenu = (open) => {
    hlava.classList.toggle('otevrene', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(!hlava.classList.contains('otevrene')));
  document.getElementById('menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  hlava.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hlava.classList.contains('otevrene')) { setMenu(false); menuBtn.focus(); }
  });
  hlava.addEventListener('focusout', (e) => { if (!hlava.contains(e.relatedTarget)) setMenu(false); });

  const hledat = document.querySelector('.hledat');
  const pole = document.getElementById('hledat-pojem');
  const vysledek = document.getElementById('hledat-vysledek');
  const pojmy = [...document.querySelectorAll('.slovnik > div')];
  const dalsi = document.querySelector('.dalsi-pojmy');
  const nic = document.querySelector('.nic-nenalezeno');
  // Hledá se bez ohledu na velikost písmen a diakritiku („handicap“ najde i „HANDICAP“, „zelena“ i „Zelená“).
  const bezDiakritiky = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const texty = pojmy.map((p) => bezDiakritiky(p.textContent));

  hledat.hidden = false;
  pole.addEventListener('input', () => {
    const dotaz = bezDiakritiky(pole.value.trim());
    let pocet = 0;
    pojmy.forEach((p, i) => {
      const shoda = !dotaz || texty[i].includes(dotaz);
      p.hidden = !shoda;
      if (shoda) pocet++;
    });
    nic.hidden = pocet > 0;
    // shoda mezi dalšími pojmy je hned vidět; po smazání dotazu se seznam zase sbalí
    dalsi.open = Boolean(dotaz) && pojmy.some((p) => !p.hidden && dalsi.contains(p));
    vysledek.textContent = dotaz ? (pocet ? `Nalezeno: ${pocet}` : 'Nic nenalezeno') : '';
  });

  // Obsah stránky: aktuální kapitola dostane aria-current.
  const odkazy = new Map([...document.querySelectorAll('.obsah-str a')].map((a) => [a.hash.slice(1), a]));
  const kapitoly = [...odkazy.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const viditelne = new Set();
  const pozorovatel = new IntersectionObserver((zaznamy) => {
    zaznamy.forEach((z) => (z.isIntersecting ? viditelne.add(z.target) : viditelne.delete(z.target)));
    const prvni = kapitoly.find((k) => viditelne.has(k));
    if (!prvni) return;
    odkazy.forEach((a, id) => (id === prvni.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }, { rootMargin: '-20% 0px -60% 0px' });
  kapitoly.forEach((k) => pozorovatel.observe(k));
})();

// výběr jazyka v hlavičce: zavře se klepnutím mimo nebo klávesou Escape
document.querySelectorAll('.jazyk-vyber').forEach(d => {
  document.addEventListener('click', e => { if (!d.contains(e.target)) d.open = false; });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
});
