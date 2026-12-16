/* =========================================================
   Cerebrito — menú hamburguesa (celulares y tabletas)
   En pantallas angostas el menú se esconde detrás del botón ☰.
   Se cierra al elegir una sección, con Esc, al tocar fuera o al girar a pantalla ancha.
   ========================================================= */
(() => {
  'use strict';
  const boton = document.getElementById('menu-btn');
  const menu = document.getElementById('menu-principal');
  const barra = document.querySelector('.topbar');
  if (!boton || !menu || !barra) return;
  const ANGOSTA = window.matchMedia('(max-width: 1100px)');
  const L = window.L || (es => es);

  const abierto = () => barra.classList.contains('menu-abierto');

  function abrir() {
    barra.classList.add('menu-abierto');
    boton.setAttribute('aria-expanded', 'true');
    boton.setAttribute('aria-label', L('Cerrar menú', 'Close menu'));
    (menu.querySelector('a.active') || menu.querySelector('a'))?.focus();
  }

  function cerrar({ devolverFoco = false } = {}) {
    if (!abierto()) return;
    barra.classList.remove('menu-abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', L('Abrir menú', 'Open menu'));
    if (devolverFoco) boton.focus();
  }

  boton.addEventListener('click', () => (abierto() ? cerrar() : abrir()));
  menu.addEventListener('click', e => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('click', e => { if (abierto() && !barra.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto()) cerrar({ devolverFoco: true }); });
  window.addEventListener('hashchange', () => cerrar());
  ANGOSTA.addEventListener('change', () => cerrar());
})();
