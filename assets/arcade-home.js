'use strict';

const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('site-menu');
const nav = toggle.closest('.nav-wrap');

document.fonts?.load('italic 900 48px Arcade Display').then((faces) => {
  if (faces.length) document.documentElement.classList.add('arcade-font-ready');
}).catch(() => { /* Keep the compact fallback heading when the font fails. */ });

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
}

setMenu(false);
nav.classList.add('nav-ready');
toggle.hidden = false;

toggle.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('click', (event) => {
  if (!menu.hidden && !nav.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!menu.hidden && !nav.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
