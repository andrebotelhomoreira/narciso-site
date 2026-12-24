
// Propostas V2.1: um botão de orçamento por vez e a foto que acompanha a categoria.
(() => {
  'use strict';
  // Proposta C: sem oferta vigente a faixa laranja sai mesmo onde o navegador não entende :has().
  const band = document.querySelector('.band-1');
  if (band && !band.querySelector('.deal:not([hidden])')) band.hidden = true;
  const swap = document.getElementById('headerSwap');
  if (swap && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible[entry.isIntersecting ? 'add' : 'delete'](entry.target));
      swap.classList.toggle('is-cta', visible.size === 0);
    });
    document.querySelectorAll('.hero-ctas, #orcamento').forEach(el => observer.observe(el));
  }
  // Só a proposta A usa .is-on: a última categoria apontada ou focada continua com a foto à mostra.
  const cats = [...document.querySelectorAll('.cats > .cat')];
  const show = event => {
    const cat = event.target.closest('.cat');
    if (cat && !cat.classList.contains('is-on')) cats.forEach(c => c.classList.toggle('is-on', c === cat));
  };
  if (cats.length) {
    cats[0].classList.add('is-on');
    cats[0].parentNode.addEventListener('pointerover', show);
    cats[0].parentNode.addEventListener('focusin', show);
  }
})();
