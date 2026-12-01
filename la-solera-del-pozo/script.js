const roomData = [
  {id:'Suite', name:'Habitación Suite', capacity:2, beds:'1 cama King · terraza y hamaca', rate:360000},
  {id:'Doble', name:'Habitación Doble', capacity:3, beds:'1 cama doble · adicional opcional', rate:260000},
  {id:'Sencilla', name:'Habitación Sencilla', capacity:3, beds:'2 camas sencillas · adicional opcional', rate:250000},
  {id:'Tertius', name:'Apartamento Tertius', capacity:5, beds:'2 habitaciones · cocina americana', rate:590000}
];
const $ = id => document.getElementById(id);
const formatCOP = value => '$' + new Intl.NumberFormat('es-CO').format(value) + ' COP';
const formatUSD = value => 'USD $' + new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(value / 4000);
const localDate = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
let today = new Date(); let tomorrow = new Date(today); tomorrow.setDate(today.getDate()+1); let dayAfter = new Date(today); dayAfter.setDate(today.getDate()+3);
$('arrival').value = localDate(tomorrow); $('departure').value = localDate(dayAfter); $('arrival').min = localDate(today); $('departure').min = localDate(today);
let currentStay = null; let selectedRoom = null; let preferredRoom = null;
['arrival','departure','adults','children'].forEach(id => $(id).addEventListener('change', () => { if (currentStay) { currentStay = null; selectedRoom = null; $('results').hidden = true; $('request-section').hidden = true; $('confirmation').hidden = true; } }));
const menu = document.querySelector('.menu-toggle');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); $('nav').classList.toggle('open', !open); });
document.querySelectorAll('#nav a').forEach(link => link.addEventListener('click', () => { menu.setAttribute('aria-expanded','false'); $('nav').classList.remove('open'); }));
document.querySelectorAll('.room-select').forEach(button => button.addEventListener('click', () => { preferredRoom = button.dataset.room; document.querySelector('#reservar').scrollIntoView({behavior:'smooth'}); $('arrival').focus({preventScroll:true}); }));
$('estimator').addEventListener('submit', event => {
 event.preventDefault();
 const arrival = $('arrival').value, departure = $('departure').value;
 const adults = Number($('adults').value), children = Number($('children').value), guests = adults + children;
 const nights = (Date.parse(departure+'T00:00:00Z') - Date.parse(arrival+'T00:00:00Z')) / 86400000;
 $('estimate-error').textContent = '';
 if (!arrival || !departure || !Number.isFinite(nights) || nights <= 0) { $('estimate-error').textContent = 'Elige una fecha de salida posterior a la llegada. La estancia debe ser de al menos una noche.'; $('results').hidden = true; $('request-section').hidden = true; return; }
 if (arrival < localDate(new Date())) { $('estimate-error').textContent = 'La fecha de llegada no puede estar en el pasado.'; $('results').hidden = true; $('request-section').hidden = true; return; }
 const options = roomData.filter(room => room.capacity >= guests);
 if (!options.length) { $('estimate-error').textContent = 'Para más de 5 huéspedes, contáctanos para consultar varias habitaciones.'; $('results').hidden = true; $('request-section').hidden = true; return; }
 currentStay = {arrival, departure, adults, children, guests, nights}; selectedRoom = null;
 $('stay-summary').textContent = `${nights} ${nights === 1 ? 'noche' : 'noches'} · ${adults} ${adults === 1 ? 'adulto' : 'adultos'} · ${children} ${children === 1 ? 'niño' : 'niños'}`;
 $('options').innerHTML = options.map(room => `<article class="option"><div><h4>${room.name}</h4><small>${room.beds} · hasta ${room.capacity} personas</small></div><div class="option-price"><strong>${formatCOP(room.rate*nights)}</strong><small>${formatUSD(room.rate*nights)} aprox.</small></div><button type="button" data-option="${room.id}" aria-pressed="false">ELEGIR</button></article>`).join('');
 $('results').hidden = false; $('request-section').hidden = true; $('confirmation').hidden = true;
 document.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => selectRoom(button.dataset.option)));
 if (preferredRoom && options.some(room => room.id === preferredRoom)) selectRoom(preferredRoom);
 preferredRoom = null;
});
function selectRoom(id) {
 selectedRoom = roomData.find(room => room.id === id);
 document.querySelectorAll('[data-option]').forEach(button => { const selected = button.dataset.option === id; button.setAttribute('aria-pressed', String(selected)); button.textContent = selected ? 'ELEGIDA' : 'ELEGIR'; });
 $('selected-summary').textContent = `${selectedRoom.name} · ${currentStay.nights} ${currentStay.nights === 1 ? 'noche' : 'noches'} · ${formatCOP(selectedRoom.rate*currentStay.nights)} de referencia`;
 $('request-section').hidden = false; $('confirmation').hidden = true;
}
$('request-form').addEventListener('submit', event => {
 event.preventDefault(); if (!currentStay || !selectedRoom || !event.currentTarget.reportValidity()) return;
 const data = new FormData(event.currentTarget);
 const message = `Hola, quisiera solicitar una reserva en La Solera del Pozo.\n\nAlojamiento: ${selectedRoom.name}\nLlegada: ${currentStay.arrival}\nSalida: ${currentStay.departure}\nNoches: ${currentStay.nights}\nHuéspedes: ${currentStay.adults} adultos, ${currentStay.children} niños\nEstimado de referencia del prototipo: ${formatCOP(selectedRoom.rate*currentStay.nights)} (${formatUSD(selectedRoom.rate*currentStay.nights)})\n\nNombre: ${data.get('name')}\nCorreo: ${data.get('email')}\nTeléfono: ${data.get('phone')}\nNotas: ${data.get('notes') || 'Sin notas'}`;
 $('whatsapp-link').href = 'https://wa.me/573204109221?text=' + encodeURIComponent(message);
 $('email-link').href = 'mailto:reservas@lasoleradelpozo.com?subject=' + encodeURIComponent('Solicitud de reserva · La Solera del Pozo') + '&body=' + encodeURIComponent(message);
 $('confirmation').hidden = false; $('confirmation').scrollIntoView({behavior:'smooth',block:'nearest'});
});
