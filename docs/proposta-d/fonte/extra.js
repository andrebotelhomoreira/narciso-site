// Proposta D: um botão de orçamento por vez e o retorno visível dos atalhos.
(() => {
  'use strict';
  const swap = document.getElementById('headerSwap');
  if (swap && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible[entry.isIntersecting ? 'add' : 'delete'](entry.target));
      swap.classList.toggle('is-cta', visible.size === 0);
    });
    document.querySelectorAll('.hero-ctas, #orcamento').forEach(el => observer.observe(el));
  }
  // O atalho preenche a categoria no site.js. Aqui o campo se acende, para a pessoa ver onde a escolha foi parar.
  const flash = el => { if (!el) return; el.classList.remove('recebeu'); void el.offsetWidth; el.classList.add('recebeu'); };
  document.addEventListener('click', event => {
    const atalho = event.target.closest('[data-category]');
    const aviso = document.getElementById('listStatus');
    if (atalho && aviso) aviso.textContent = 'Categoria escolhida: ' + atalho.textContent.trim() + '.';
    if (atalho) setTimeout(() => flash(document.getElementById('productCategory')), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
    if (event.target.closest('[data-item]')) flash(document.getElementById('itemsList'));
  });
})();
