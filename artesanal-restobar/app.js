const dishes = [
  {category:'Entradas', name:'Berenjenas al horno', description:'Tomate asado, queso costeño y albahaca fresca.', price:'$ 24.000', tag:'Vegetariano'},
  {category:'Entradas', name:'Carimañolas de la casa', description:'Yuca dorada, queso y una salsa criolla para compartir.', price:'$ 22.000', tag:'Para empezar'},
  {category:'Pizzas', name:'La Caribe', description:'Tomate, mozzarella, camarones, cebolla y un toque de ají.', price:'$ 48.000', tag:'Toque picante'},
  {category:'Pizzas', name:'Huerta y fuego', description:'Vegetales asados, mozzarella, rúgula y aceite de albahaca.', price:'$ 39.000', tag:'Vegetariano'},
  {category:'Pizzas', name:'La Artesanal', description:'Pepperoni, champiñones, tomate de la casa y mozzarella.', price:'$ 43.000', tag:'Del horno'},
  {category:'Para compartir', name:'Tabla del encuentro', description:'Quesos, embutidos, aceitunas y pan artesanal.', price:'$ 52.000', tag:'Para la mesa'},
  {category:'Cervezas', name:'Rubia artesanal', description:'Ligera, fresca y perfecta para el calor samario.', price:'$ 16.000', tag:'Cerveza'},
  {category:'Cervezas', name:'Roja artesanal', description:'Notas de caramelo y un final tostado.', price:'$ 18.000', tag:'Cerveza'},
  {category:'Cócteles', name:'Maracuyá y ron', description:'Ron, maracuyá, limón y un toque de hierbabuena.', price:'$ 29.000', tag:'De la barra'},
  {category:'Cócteles', name:'Tamarindo picante', description:'Tequila, tamarindo, limón y un borde de sal y ají.', price:'$ 32.000', tag:'Toque picante'},
  {category:'Postres', name:'Coco y panela', description:'Cremoso de coco con crocante de panela.', price:'$ 19.000', tag:'Algo dulce'},
  {category:'Postres', name:'Brownie tibio', description:'Chocolate, helado de vainilla y salsa de cacao.', price:'$ 21.000', tag:'Algo dulce'}
];
const grid = document.querySelector('#menu-grid');
const search = document.querySelector('#menu-search');
let selected = 'Todas';
function renderMenu() {
  const query = search.value.trim().toLocaleLowerCase('es');
  const result = dishes.filter(d => (selected === 'Todas' || d.category === selected) && `${d.name} ${d.description} ${d.tag}`.toLocaleLowerCase('es').includes(query));
  grid.innerHTML = result.map(d => `<article class="dish"><div class="dish-heading"><h3>${d.name}</h3><strong>${d.price}</strong></div><p>${d.description}</p><small>${d.tag} · ${d.category}</small></article>`).join('');
  document.querySelector('.no-results').hidden = result.length > 0;
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  selected = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
  renderMenu();
}));
search.addEventListener('input', renderMenu);
renderMenu();
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Abrir menú'); }));
const today = new Date();
const localToday = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
document.querySelectorAll('input[type=date]').forEach(input => input.min = localToday);
const wa = message => `https://wa.me/573135346382?text=${encodeURIComponent(message)}`;
const readableDate = value => { const [y,m,d] = value.split('-'); return `${d}/${m}/${y}`; };
const reservationForm = document.querySelector('#reservation-form');
reservationForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(reservationForm);
  const date = data.get('fecha');
  const day = new Date(`${date}T12:00:00`).getDay();
  const time = data.get('hora');
  const closing = day === 0 ? '21:00' : (day === 5 || day === 6 ? '23:00' : '22:00');
  const error = document.querySelector('#reservation-error');
  if (time < '12:00' || time >= closing) {
    error.textContent = `El horario para ese día es de 12:00 p. m. a ${day === 0 ? '9:00' : (day === 5 || day === 6 ? '11:00' : '10:00')} p. m. Elige una hora antes del cierre.`;
    return;
  }
  error.textContent = '';
  const message = `Hola, Artesanal Restobar. Me gustaría solicitar una reserva:\n\nFecha: ${readableDate(date)}\nHora: ${time}\nPersonas: ${data.get('personas')}\nPreferencia: ${data.get('espacio')}\nNombre: ${data.get('nombre')}\nCelular: ${data.get('telefono')}\nNotas: ${data.get('notas') || 'Ninguna'}\n\n¿Me confirman la disponibilidad? ¡Gracias!`;
  document.querySelector('#reservation-whatsapp').href = wa(message);
  reservationForm.hidden = true;
  document.querySelector('#reservation-success').hidden = false;
});
const eventForm = document.querySelector('#event-form');
eventForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(eventForm);
  const message = `Hola, Artesanal Restobar. Me gustaría consultar por un evento:\n\nTipo de evento: ${data.get('tipo')}\nFecha: ${readableDate(data.get('fecha'))}\nInvitados: ${data.get('invitados')}\nNombre: ${data.get('nombre')}\nMi idea: ${data.get('idea')}\n\nQuedo atento a los detalles. ¡Gracias!`;
  document.querySelector('#event-whatsapp').href = wa(message);
  eventForm.hidden = true;
  document.querySelector('#event-success').hidden = false;
});
document.querySelectorAll('[data-reset]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.reset;
  document.querySelector(`#${id}-success`).hidden = true;
  document.querySelector(`#${id}-form`).hidden = false;
}));
