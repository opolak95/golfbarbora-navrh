// Souhlas s cookies: lišta při první návštěvě, nastavení podle druhů a spouštění volitelných skriptů.
// Volitelný skript se do stránky vkládá vypnutý a spustí se až se souhlasem:
//   <script type="text/plain" data-souhlas="obsah" data-src="https://…"></script>
// Volba se ukládá v localStorage s verzí a datem. Po změně druhů nebo nástrojů zvyšte VERZE,
// lišta se pak všem ukáže znovu. Odkaz nebo tlačítko s atributem data-cookies-nastaveni otevře nastavení.
(() => {
  'use strict';
  const KLIC = 'gb-souhlas', VERZE = 2, PLATNOST_DNI = 365;
  // Měření návštěvnosti zatím web nemá. Až ho klub vybere: přidat 'mereni' sem, přepínač do dialogu,
  // popis na stránku cookies.html a zvýšit VERZE. Spouštění skriptů s data-souhlas="mereni" už je připravené.
  const DRUHY = ['obsah'];
  const zasady = new URL('cookies.html', document.currentScript.src).href;

  const nacti = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KLIC));
      if (v && v.verze === VERZE && Date.now() - Date.parse(v.datum) < PLATNOST_DNI * 864e5) return v;
    } catch { /* nečitelná nebo nedostupná hodnota = zatím bez volby */ }
    return null;
  };
  let volba = nacti();

  const LISTA = `
<section class="souhlas" id="souhlas" aria-labelledby="souhlas-h" hidden>
  <div class="souhlas-text"><h2 id="souhlas-h">Cookies a soukromí</h2>
  <p>Bez souhlasu si web pamatuje jen to, co sami nastavíte. Se&nbsp;souhlasem načteme i&nbsp;obsah jiných služeb, třeba přenos z&nbsp;webkamery. <a href="${zasady}">Více o&nbsp;cookies</a></p></div>
  <div class="souhlas-akce">
    <button type="button" data-volba="nic">Odmítnout vše</button>
    <button type="button" data-volba="vse">Přijmout vše</button>
    <button type="button" class="souhlas-nastavit" data-cookies-nastaveni>Nastavit podrobně</button>
  </div>
</section>`;

  const spust = () => document.querySelectorAll('script[type="text/plain"][data-souhlas]').forEach(s => {
    if (!volba?.[s.dataset.souhlas]) return;
    const n = document.createElement('script');
    if (s.dataset.src) n.src = s.dataset.src; else n.textContent = s.textContent;
    s.replaceWith(n);
  });

  // lišta hned za odkazem „Přeskočit na obsah“, aby na ni klávesnice narazila jako první
  const pred = document.querySelector('.skok');
  if (pred) pred.insertAdjacentHTML('afterend', LISTA);
  else document.body.insertAdjacentHTML('afterbegin', LISTA);
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="souhlas-dlg" id="souhlas-dlg" aria-labelledby="souhlas-dlg-h">
  <form method="dialog">
    <div class="souhlas-dlg-hlava">
      <h2 id="souhlas-dlg-h">Nastavení cookies</h2>
      <button type="submit" value="" class="souhlas-zavrit">Zavřít</button>
    </div>
    <p>Nezbytné ukládání běží vždy. Ostatní zapnete jen vy a&nbsp;stejně snadno zase vypnete. Co přesně se ukládá, popisuje stránka <a href="${zasady}">Cookies</a>.</p>
    <ul class="souhlas-druhy">
      <li>
        <div class="druh"><h3>Nezbytné</h3><span class="druh-vzdy">Vždy zapnuto</span></div>
        <p>Uloží v&nbsp;tomto prohlížeči vaši volbu a&nbsp;její datum, aby se lišta neukazovala znovu, a&nbsp;odpaliště, které zvolíte v&nbsp;procházce hřištěm. Nic dalšího o&nbsp;vás nezjišťuje.</p>
      </li>
      <li>
        <label class="druh"><h3>Obsah jiných služeb</h3><input type="checkbox" name="obsah" role="switch" aria-describedby="druh-obsah"></label>
        <p id="druh-obsah">Přenos z&nbsp;webkamery a&nbsp;další vložený obsah z&nbsp;cizích serverů. Tyto služby uvidí vaši IP adresu a&nbsp;mohou ukládat vlastní cookies.</p>
      </li>
    </ul>
    <div class="souhlas-akce souhlas-akce-3">
      <button type="submit" value="nic">Odmítnout vše</button>
      <button type="submit" value="vse">Přijmout vše</button>
      <button type="submit" value="vyber">Uložit výběr</button>
    </div>
  </form>
</dialog>
<p class="souhlas-stav" role="status"></p>`);

  const lista = document.getElementById('souhlas'), dlg = document.getElementById('souhlas-dlg');
  const stav = document.querySelector('.souhlas-stav');
  let zpet = null;

  // výška otevřené lišty (i s mezerou pod ní) pro scroll-padding, patičku, náhled a meze mapy; skrytá lišta = 0
  const vyska = () => {
    const h = lista.offsetHeight ? lista.offsetHeight + parseFloat(getComputedStyle(lista).bottom) : 0;
    document.documentElement.style.setProperty('--souhlas-h', h + 'px');
  };
  new ResizeObserver(vyska).observe(lista);

  // po zavření lišty pokračuje fokus na začátku stránky (logo), ne na konci dokumentu
  const zavriListu = () => {
    const meloFokus = lista.contains(document.activeElement) || dlg.open;
    lista.hidden = true;
    if (meloFokus) (document.querySelector('.logo') || document.querySelector('main') || document.body).focus();
  };

  const uloz = nova => {
    const odvolano = DRUHY.some(k => volba?.[k] && !nova[k]);
    volba = { verze: VERZE, datum: new Date().toISOString(), ...nova };
    try { localStorage.setItem(KLIC, JSON.stringify(volba)); } catch { /* bez úložiště platí volba jen pro tuto stránku */ }
    // už spuštěné skripty nejde zastavit, proto se po odvolání stránka načte znovu bez nich
    if (odvolano) { location.reload(); return; }
    zavriListu();
    const zapnute = DRUHY.filter(k => nova[k]).length;
    stav.textContent = zapnute === DRUHY.length ? 'Uloženo: vše povoleno.' : zapnute ? 'Uloženo: povoleno jen vybrané.' : 'Uloženo: jen nezbytné.';
    spust();
    document.dispatchEvent(new CustomEvent('gb-souhlas', { detail: volba }));
  };
  const vse = ano => Object.fromEntries(DRUHY.map(k => [k, ano]));

  lista.addEventListener('click', e => {
    const b = e.target.closest('[data-volba]');
    if (b) uloz(vse(b.dataset.volba === 'vse'));
  });
  // Escape lištu jen skryje; nic se neuloží a nic volitelného se nespustí
  lista.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); zavriListu(); } });

  const otevri = () => {
    zpet = document.activeElement;
    DRUHY.forEach(k => { dlg.querySelector(`[name="${k}"]`).checked = !!volba?.[k]; });
    dlg.returnValue = '';
    dlg.showModal();
  };
  dlg.addEventListener('close', () => {
    const v = dlg.returnValue;
    if (v === 'nic' || v === 'vse') uloz(vse(v === 'vse'));
    else if (v === 'vyber') uloz(Object.fromEntries(DRUHY.map(k => [k, dlg.querySelector(`[name="${k}"]`).checked])));
    if (zpet?.isConnected && !lista.contains(zpet)) zpet.focus();
    else if (!lista.hidden) lista.querySelector('.souhlas-nastavit').focus();
  });
  // klik na ztmavené pozadí zavře nastavení beze změny
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(''); });

  document.addEventListener('click', e => {
    const n = e.target.closest('[data-cookies-nastaveni]');
    if (n) { e.preventDefault(); otevri(); }
    if (e.target.closest('[data-cookies-znovu]')) {
      try { localStorage.removeItem(KLIC); } catch { /* nic */ }
      if (volba && DRUHY.some(k => volba[k])) { location.reload(); return; }
      volba = null;
      lista.hidden = false;
      lista.querySelector('button').focus();
    }
  });

  window.gbSouhlas = { ma: druh => !!volba?.[druh], nastaveni: otevri };
  if (volba) spust(); else lista.hidden = false;
})();
