import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('index.html');
const pump = 'https://pump.fun/coin/AA1hANzAbftBU32KQCYfbsYnyMqA3uGCBeek1ZE5pump';
const sea = 'https://opensea.io/collection/cumzillaraptors';
const setup = () => new JSDOM(html, { url: 'https://cumzillaraptor.com/', runScripts: 'outside-only' });
const links = (container) => Array.from(container.querySelectorAll('a'), (link) => [link.textContent.trim(), link.getAttribute('href')]);

test('new homepage has both exact purchase labels, official URLs, and three menu destinations', () => {
  const { window } = setup();
  const { document } = window;
  assert.deepEqual(links(document.querySelector('.purchase')), [['Buy $CUM 💦', pump], ['Buy a Cumzillaraptor🦖', sea]]);
  assert.deepEqual(links(document.querySelector('#site-menu')), [['Home', '/'], ['$CUM 💦', pump], ['Cumzillaraptors 🦖', sea]]);
  assert.equal(document.querySelectorAll('h1').length, 1);
  window.close();
});

test('features the original mascot and the upcoming 18+ teaser without replacing the mint and claim gates', () => {
  const { window } = setup();
  const mascot = window.document.querySelector('main img');
  assert.match(mascot.getAttribute('src'), /assets\/cumzillaraptor116\.svg$/);
  assert.ok(mascot.alt);
  assert.match(read('assets/cumzillaraptor116.svg'), /<svg[\s>]/);
  assert.match(window.document.querySelector('main').textContent, /18\+[^\n]*coming soon/i);
  assert.doesNotMatch(html, /LAUNCH_AT|status-wrap|id="status-bar"|stat-minted|stat-claimed/);
  window.close();
});

test('hamburger exposes state, dismisses on outside click and Escape, and restores focus', () => {
  const { window } = setup();
  window.eval(read('assets/arcade-home.js'));
  const { document } = window;
  const button = document.querySelector('[aria-controls="site-menu"]');
  const menu = document.getElementById('site-menu');
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.equal(menu.hidden, true);
  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  menu.querySelector('a').focus();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(menu.hidden, true);
  assert.equal(document.activeElement, button);
  button.click();
  document.querySelector('h1').click();
  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  window.close();
});

test('arcade motion is opt-in by system preference and the two purchase controls share the green treatment', () => {
  const css = read('assets/arcade-home.css');
  assert.match(css, /--neon:\s*#6dfe41/i);
  assert.match(css, /\.buy\s*\{[^}]*background:[^}]*var\(--neon\)/);
  assert.match(css, /prefers-reduced-motion:\s*no-preference/);
});
