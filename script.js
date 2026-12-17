'use strict';

const get = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
get('#year').textContent = new Date().getFullYear();

// Navegación. El menú también se cierra al salir de él con el teclado.
const menu = get('#menu-toggle');
const links = get('#nav-links');
function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!links.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 65rem)').addEventListener('change', () => setMenu(false));

const sections = all('#nav-links a').map((link) => ({ link, target: get(link.hash) }));
const header = get('.header');
let current = get('#nav-links [aria-current]');
function highlightSection() {
  const top = header.offsetHeight + 22;
  let active = sections[0].link;
  for (const {link, target} of sections.slice(1)) {
    if (target.id === 'galeria') continue;
    if (target.getBoundingClientRect().top <= top) active = link;
  }
  if (location.hash === '#galeria' && active.hash === '#nosotros') active = get('[href="#galeria"]');
  if (current !== active) {
    current?.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'location');
    current = active;
  }
}
highlightSection();
['scroll', 'resize', 'hashchange'].forEach(type => window.addEventListener(type, highlightSection, {passive:true}));

// Las ventanas nativas mantienen el foco, admiten Escape y lo devuelven al botón.
function preview(dialog) {
  const status = dialog.querySelector('.status');
  if (status) status.textContent = '';
  dialog.showModal();
  dialog.scrollTop = 0;
}
all('dialog').forEach(dialog => {
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('.close, a')) dialog.close();
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
all('.whatsapp-trigger').forEach(button => {
  button.addEventListener('click', () => preview(get('#whatsapp-dialog')));
});

// La galería comienza en pausa y solo avanza sola si el visitante lo elige.
const frames = all('.gallery figure');
const dots = all('.dots button');
const play = get('#play');
let frame = 0;
let timer;
function displayFrame(index) {
  frame = (index + frames.length) % frames.length;
  frames.forEach((item, i) => {
    item.hidden = frame !== i;
    dots[i].setAttribute('aria-current', String(i === frame));
  });
}
function autoPlay(on) {
  clearInterval(timer);
  timer = on ? setInterval(() => displayFrame(frame + 1), 5800) : undefined;
  play.setAttribute('aria-label', on ? 'Pausar galería' : 'Reproducir galería');
  play.querySelector('path').setAttribute('d', on ? 'M9 5v14m6-14v14' : 'm7 4 12 8-12 8Z');
}
function manualFrame(index) {
  autoPlay(false);
  displayFrame(index);
}
dots.forEach((button,i) => button.addEventListener('click', () => manualFrame(i)));
get('#gallery-prev').addEventListener('click', () => manualFrame(frame - 1));
get('#gallery-next').addEventListener('click', () => manualFrame(frame + 1));
play.addEventListener('click', () => autoPlay(!timer));
motion.addEventListener('change', () => autoPlay(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPlay(false); });

// Los formularios se procesan únicamente en esta pestaña.
const estimate = get('#estimator-form');
const contact = get('#contact-form');
const elevator = get('#ascensor');
const floors = get('#pisos');
const note = get('#contact-message');
const attachment = get('#attachment');
const phone = get('#contact-phone');
const email = get('#contact-email');
const service = get('#contact-service');
const text = selector => get(selector).value.trim();
const money = new Intl.NumberFormat('es-CL', {style:'currency', currency:'CLP', maximumFractionDigits:0});
const demoRates = {flete:18000, mediana:28000, grande:45000};
let route = '';
let example = false;

function updateElevator() {
  floors.disabled = elevator.checked;
}
elevator.addEventListener('change', updateElevator);
updateElevator();

function validateText(field) {
  field.setCustomValidity(field.required && !field.value.trim() ? 'Completa este campo.' : '');
}
all('input[type=text], input:not([type]), textarea').forEach(field => {
  field.addEventListener('input', () => field.setCustomValidity(''));
});
estimate.addEventListener('input', () => { example = false; });
get('#example').addEventListener('click', () => {
  const values = {origen:'Providencia', destino:'Maipú', distancia:18, peso:250, pisos:2, tipo:'mediana'};
  for (const [id, value] of Object.entries(values)) {
    get('#' + id).value = value;
    get('#' + id).setCustomValidity('');
  }
  elevator.checked = false;
  updateElevator();
  example = true;
  estimate.scrollIntoView({block:'center'});
  get('#origen').focus({preventScroll:true});
});

estimate.addEventListener('submit', (event) => {
  event.preventDefault();
  validateText(get('#origen'));
  validateText(get('#destino'));
  if (!estimate.reportValidity()) return;

  const distance = Number(text('#distancia'));
  const weight = Number(text('#peso'));
  const steps = elevator.checked ? 0 : Number(floors.value);
  const type = get('#tipo');
  const total = demoRates[type.value] + distance * 1500 + weight * 18 + steps * 7000;
  const amount = factor => money.format(Math.round(total * factor / 1000) * 1000);
  get('#result-price').textContent = amount(.85) + ' – ' + amount(1.15);
  const access = elevator.checked ? 'Con ascensor' : 'Pisos por escalera: ' + steps;
  route = [
    'De ' + text('#origen') + ' a ' + text('#destino') + ' · ' + distance + ' km',
    type.selectedOptions[0].text + ' · ' + weight + ' kg',
    access
  ].join('\n');
  get('#result-detail').textContent = route;
  preview(get('#result-card'));
});

function linkRoute(value) {
  attachment.hidden = !value;
  get('#route-info').textContent = value;
  note.required = !value;
  note.placeholder = value ? 'Fecha tentativa y detalles adicionales (opcional)' :
    'Origen, destino, fecha tentativa y objetos que necesitas mover…';
  note.setCustomValidity('');
}
get('#use-estimate').addEventListener('click', () => {
  linkRoute(route);
  service.value = get('#tipo').value === 'flete' ? 'Flete o traslado' : 'Mudanza de hogar';
  if (example && !text('#contact-name') && !phone.value && !email.value && !note.value) {
    get('#contact-name').value = 'Andrea Ejemplo';
    email.value = 'andrea@example.com';
    note.value = 'Me gustaría coordinar el traslado de un sofá y diez cajas para el próximo sábado.';
    get('#contact-name').setCustomValidity('');
    phone.setCustomValidity('');
  }
});
get('#detach').addEventListener('click', () => { linkRoute(''); note.focus(); });
all('[data-service]').forEach(link => link.addEventListener('click', () => {
  linkRoute('');
  service.value = link.dataset.service;
}));
[phone, email].forEach(field => field.addEventListener('input', () => phone.setCustomValidity('')));

contact.addEventListener('submit', (event) => {
  event.preventDefault();
  validateText(get('#contact-name'));
  validateText(note);
  const tel = phone.value.trim();
  const mail = email.value.trim();
  let error = '';
  if (!tel && !mail) error = 'Indica un teléfono o un correo de ejemplo.';
  else if (tel && !/^\+?[\d ()-]+$/.test(tel)) error = 'Revisa el número de teléfono.';
  else if (tel && !/^\d{7,15}$/.test(tel.replace(/\D/g,''))) error = 'Usa un teléfono de 7 a 15 dígitos.';
  phone.setCustomValidity(error);
  if (!contact.reportValidity()) return;

  get('#contact-response').textContent = [
    'Consulta de ' + text('#contact-name'),
    [tel, mail].filter(Boolean).join(' · '),
    service.value,
    get('#route-info').textContent,
    note.value.trim()
  ].filter(Boolean).join('\n');
  preview(get('#contact-dialog'));
});

async function copyMessage(selector, content) {
  const summary = get(selector);
  const status = summary.closest('dialog').querySelector('.status');
  try {
    await navigator.clipboard.writeText(content);
    status.textContent = 'Texto copiado al portapapeles.';
  } catch {
    // El navegador puede bloquear el portapapeles en algunas vistas previas.
    const range = document.createRange();
    range.selectNodeContents(summary);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Selecciona Copiar en el menú de tu dispositivo.';
  }
}
get('#copy-contact').addEventListener('click', () =>
  copyMessage('#contact-response', get('#contact-response').textContent));
get('#copy-estimate').addEventListener('click', () =>
  copyMessage('#result-detail', 'Transportes Riva · Simulación con tarifas ficticias\n' +
    route + '\nEstimación: ' + get('#result-price').textContent + ' CLP'));
