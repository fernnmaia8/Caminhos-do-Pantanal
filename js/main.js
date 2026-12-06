/* Caminhos do Pantanal — interações */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  /* Imagens: original (local ou externa) primeiro; depois candidatos do Wikimedia Commons */
  const CM = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
  const nome = n => encodeURIComponent(n.trim().replace(/ /g, '_'));
  $$('img[data-c]').forEach(img => {
    const fila = [img.dataset.l || img.dataset.x, ...img.dataset.c.split('|').map(n => CM + nome(n) + '?width=1000')].filter(Boolean);
    let k = 0;
    const proxima = () => { k < fila.length ? (img.src = fila[k++]) : img.classList.add('off'); };
    img.addEventListener('error', proxima);
    if (!img.closest('.phase')) img.loading = 'lazy';
    proxima();
  });

  /* Créditos: links para a página de cada arquivo do Commons */
  const arquivos = [...new Set($$('img[data-c]').map(i => i.dataset.c.split('|')[0]))];
  $('#cred').innerHTML = arquivos.map(n => `<li><a href="https://commons.wikimedia.org/wiki/File:${nome(n)}" target="_blank" rel="noopener">${n}</a></li>`).join('');

  /* Cabeçalho e indicador de progresso */
  const barra = $('#bar'), topo = $('#top');
  const rolar = () => {
    const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    topo.classList.toggle('solid', scrollY > 40);
  };
  addEventListener('scroll', rolar, { passive: true });
  rolar();

  /* Menu móvel */
  const burger = $('#burger'), menu = $('#menu');
  const abrir = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', () => abrir(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => abrir(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });

  /* Destaque do item de menu da seção visível */
  const links = $$('#menu a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* Entrada dos elementos ao rolar */
  const rev = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vis'); rev.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.rv').forEach(el => rev.observe(el));

  /* Ciclo das águas: abas + nível ilustrativo */
  const agua = $('#water'), abas = $$('[role=tab]', agua), fases = $$('.phase', agua), nivel = [88, 48, 16];
  const escolher = n => {
    abas.forEach((t, i) => t.setAttribute('aria-selected', i === n));
    fases.forEach((p, i) => p.classList.toggle('act', i === n));
    agua.style.setProperty('--lv', nivel[n] + '%');
  };
  abas.forEach((t, i) => {
    t.addEventListener('click', () => escolher(i));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
      escolher(n); abas[n].focus();
    });
  });
  escolher(0);

  /* Galeria ampliada */
  const lb = $('#lb'), foto = $('img', lb), legenda = $('#lbc'), fotos = $$('.g img');
  let atual = 0;
  const mostrar = n => {
    atual = (n + fotos.length) % fotos.length;
    const i = fotos[atual];
    foto.src = i.src.replace(/width=\d+/, 'width=1800');
    foto.alt = i.alt; legenda.textContent = i.alt;
  };
  $$('.g').forEach((b, n) => b.addEventListener('click', () => { mostrar(n); lb.showModal(); }));
  $('#lbx').addEventListener('click', () => lb.close());
  $('#lbp').addEventListener('click', () => mostrar(atual - 1));
  $('#lbn').addEventListener('click', () => mostrar(atual + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });
})();
