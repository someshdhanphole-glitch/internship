const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* Mobile menu */
const burger = $('.burger');
const menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Process tabs */
const steps = [
  ['Project Research', 'We study your business, audience and competitors, then agree on goals and scope.'],
  ['Wireframes', 'We sketch the layout and user journey so structure is settled before visuals.'],
  ['Design', 'We apply your brand with colour, type and imagery, and refine it with your feedback.'],
  ['Development', 'We build, test across devices, launch and support the site.']
];
const tabs = $$('[role="tab"]');
const panel = $('#panel');
function selectTab(i) {
  tabs.forEach((tab, n) => {
    tab.setAttribute('aria-selected', n === i);
    tab.tabIndex = n === i ? 0 : -1;
  });
  [$('h3', panel).textContent, $('p', panel).textContent] = steps[i];
  panel.setAttribute('aria-labelledby', tabs[i].id);
  panel.classList.remove('fade');
  void panel.offsetWidth; // restart the animation
  panel.classList.add('fade');
}
$('.tabs').addEventListener('click', e => {
  const tab = e.target.closest('[role="tab"]');
  if (tab) selectTab(Number(tab.dataset.step));
});
$('.tabs').addEventListener('keydown', e => {
  const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!move) return;
  const i = (Number(e.target.dataset.step) + move + tabs.length) % tabs.length;
  selectTab(i);
  tabs[i].focus();
});
selectTab(0);

/* Service filter */
$('.filters').addEventListener('click', e => {
  const btn = e.target.closest('[data-filter]');
  if (!btn) return;
  $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  $$('.card').forEach(card => {
    card.hidden = btn.dataset.filter !== 'all' && card.dataset.category !== btn.dataset.filter;
    card.classList.toggle('fade', !card.hidden);
  });
});

/* Testimonial slider */
const slider = $('.slider');
const slides = $$('.slide');
const dots = $('.dots');
let current = 0;
let timer;
slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
  dot.dataset.index = i;
  dots.append(dot);
});
function showSlide(i) {
  current = (i + slides.length) % slides.length;
  $('.track').style.transform = `translateX(-${current * 100}%)`;
  slides.forEach((s, n) => s.setAttribute('aria-hidden', n !== current));
  [...dots.children].forEach((d, n) => d.setAttribute('aria-current', n === current));
}
const stop = () => clearInterval(timer);
function play() {
  stop();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(() => showSlide(current + 1), 5000);
  }
}
slider.addEventListener('click', e => {
  if (e.target.closest('.prev')) showSlide(current - 1);
  if (e.target.closest('.next')) showSlide(current + 1);
  if (e.target.dataset.index) showSlide(Number(e.target.dataset.index));
});
slider.addEventListener('mouseenter', stop);
slider.addEventListener('mouseleave', play);
slider.addEventListener('focusin', stop);
slider.addEventListener('focusout', play);
showSlide(0);
play();

/* Consultation modal */
const modal = $('.modal');
const form = $('form', modal);
const success = $('.success', modal);

document.addEventListener('click', e => {
  const opener = e.target.closest('[data-open]');
  if (!opener) return;
  form.reset();
  clearErrors();
  form.hidden = false;
  success.hidden = true;
  form.elements.service.value = opener.dataset.open;
  modal.showModal(); // native dialog handles Esc and focus trapping
});
$('.close', modal).addEventListener('click', () => modal.close());
// A click on the dialog element itself means the backdrop was clicked
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

const rules = {
  name: v => v.length >= 2 ? '' : 'Enter your full name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email like name@example.com.',
  phone: v => /^\d{10}$/.test(v) ? '' : 'Enter exactly 10 digits.',
  service: v => v ? '' : 'Choose a service.',
  brief: v => v.length >= 10 ? '' : 'Describe your project in at least 10 characters.'
};
function validate(field) {
  const message = rules[field.name](field.value.trim());
  $(`#${field.name}-err`).textContent = message;
  field.setAttribute('aria-invalid', Boolean(message));
  return !message;
}
function clearErrors() {
  $$('small', form).forEach(s => s.textContent = '');
  $$('[aria-invalid]', form).forEach(f => f.removeAttribute('aria-invalid'));
}
form.addEventListener('input', e => {
  if (e.target.getAttribute('aria-invalid') === 'true') validate(e.target);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = Object.keys(rules).map(name => form.elements[name]);
  const invalid = fields.filter(f => !validate(f));
  if (invalid.length) return invalid[0].focus();

  const data = Object.fromEntries(fields.map(f => [f.name, f.value.trim()]));
  console.log(JSON.stringify(data, null, 2));
  $('p', success).textContent = `Thanks, ${data.name}. We have noted your interest in ${data.service}.`;
  form.hidden = true;
  success.hidden = false;
  success.focus();
});
