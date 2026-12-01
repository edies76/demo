const roomData = [
  {id:'Suite', name:'Habitación Suite', capacity:2, beds:'1 cama King · terraza y hamaca', rate:360000, image:'bg-sw2.webp', kicker:'01 / PARA DOS', title:'Habitación <em>Suite.</em>', description:'Una pausa para dos, con terraza y hamaca para disfrutar el ritmo tranquilo de Santa Marta.', facts:['2 PERSONAS','CAMA KING','TERRAZA Y HAMACA']},
  {id:'Doble', name:'Habitación Doble', capacity:3, beds:'1 cama doble · adicional opcional', rate:260000, image:'bg-d1.jpg', kicker:'02 / PARA COMPARTIR', title:'Habitación <em>Doble.</em>', description:'Un espacio acogedor para compartir y descansar después de recorrer la ciudad.', facts:['HASTA 3 PERSONAS','CAMA DOBLE','ADICIONAL OPCIONAL']},
  {id:'Sencilla', name:'Habitación Sencilla', capacity:3, beds:'2 camas sencillas · adicional opcional', rate:250000, image:'bg-s3.webp', kicker:'03 / A TU MANERA', title:'Habitación <em>Sencilla.</em>', description:'Dos camas sencillas y la comodidad de tener el Centro Histórico a unos pasos.', facts:['HASTA 3 PERSONAS','2 CAMAS SENCILLAS','ADICIONAL OPCIONAL']},
  {id:'Tertius', name:'Apartamento Tertius', capacity:5, beds:'2 habitaciones · cocina americana', rate:590000, image:'15.webp', kicker:'04 / PARA QUEDARSE MÁS', title:'Apartamento <em>Tertius.</em>', description:'Un apartamento independiente para compartir, con salón, cocina americana y terrazas.', facts:['HASTA 5 PERSONAS','2 HABITACIONES','2 BAÑOS PRIVADOS']}
];
const $ = id => document.getElementById(id);
const menu = document.querySelector('.menu-toggle');
menu?.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); $('nav').classList.toggle('open', !open); });
document.querySelectorAll('#nav a').forEach(link => link.addEventListener('click', () => { menu.setAttribute('aria-expanded','false'); $('nav').classList.remove('open'); }));
const preferred = new URLSearchParams(location.search).get('tipo');
if ($('detail-title')) {
  const room = roomData.find(item => item.id.toLowerCase() === (preferred || '').toLowerCase()) || roomData[0];
  $('detail-kicker').textContent = room.kicker; $('detail-title').innerHTML = room.title; $('detail-description').textContent = room.description;
  $('detail-image').src = 'assets/photos/' + room.image; $('detail-image').alt = room.name + ' en La Solera del Pozo';
  $('detail-facts').replaceChildren(...room.facts.map(fact => { const span = document.createElement('span'); span.textContent = fact; return span; }));
  $('detail-book').href = 'reservar.html?tipo=' + encodeURIComponent(room.id); document.title = room.name + ' | La Solera del Pozo';
}
if ($('estimator')) {
  const formatCOP = value => '$' + new Intl.NumberFormat('es-CO').format(value) + ' COP';
  const formatUSD = value => 'USD $' + new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(value / 4000);
  const localDate = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const today = new Date(), tomorrow = new Date(today), dayAfter = new Date(today); tomorrow.setDate(today.getDate()+1); dayAfter.setDate(today.getDate()+3);
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('solera-stay') || '{}'); } catch (_) {}
  $('arrival').min = localDate(today); $('departure').min = localDate(today);
  $('arrival').value = saved.arrival >= localDate(today) ? saved.arrival : localDate(tomorrow);
  $('departure').value = saved.departure > $('arrival').value ? saved.departure : localDate(dayAfter);
  if (saved.adults) $('adults').value = saved.adults; if (saved.children !== undefined) $('children').value = saved.children;
  let currentStay = null, selectedRoom = null, preferredRoom = preferred || saved.room;
  const persist = () => { try { localStorage.setItem('solera-stay', JSON.stringify({arrival:$('arrival').value, departure:$('departure').value, adults:$('adults').value, children:$('children').value, room:selectedRoom?.id || preferredRoom || ''})); } catch (_) {} };
  ['arrival','departure','adults','children'].forEach(id => $(id).addEventListener('change', () => { currentStay = null; selectedRoom = null; $('results').hidden = true; $('request-section').hidden = true; $('confirmation').hidden = true; persist(); }));
  $('estimator').addEventListener('submit', event => {
    event.preventDefault();
    const arrival = $('arrival').value, departure = $('departure').value, adults = Number($('adults').value), children = Number($('children').value), guests = adults + children;
    const nights = (Date.parse(departure+'T00:00:00Z') - Date.parse(arrival+'T00:00:00Z')) / 86400000;
    $('estimate-error').textContent = ''; $('arrival').removeAttribute('aria-invalid'); $('departure').removeAttribute('aria-invalid');
    if (!arrival || !departure || !Number.isFinite(nights) || nights <= 0 || arrival < localDate(new Date())) {
      $('estimate-error').textContent = 'Elige una llegada desde hoy y una salida posterior. La estancia debe ser de al menos una noche.'; $('arrival').setAttribute('aria-invalid','true'); $('departure').setAttribute('aria-invalid','true'); $('results').hidden = true; $('request-section').hidden = true; $('arrival').focus(); return;
    }
    const options = roomData.filter(room => room.capacity >= guests);
    if (!options.length) { $('estimate-error').textContent = 'Para más de 5 huéspedes, contáctanos para consultar varias habitaciones.'; $('results').hidden = true; $('request-section').hidden = true; return; }
    currentStay = {arrival, departure, adults, children, guests, nights}; selectedRoom = null;
    $('stay-summary').textContent = `${nights} ${nights === 1 ? 'noche' : 'noches'} · ${adults} ${adults === 1 ? 'adulto' : 'adultos'} · ${children} ${children === 1 ? 'niño' : 'niños'}`;
    $('options').innerHTML = options.map(room => `<article class="option"><div><h3>${room.name}</h3><small>${room.beds} · hasta ${room.capacity} personas</small></div><div class="option-price"><strong>${formatCOP(room.rate*nights)}</strong><small>${formatUSD(room.rate*nights)} aprox.</small></div><button type="button" data-option="${room.id}" aria-pressed="false">ELEGIR</button></article>`).join('');
    $('results').hidden = false; $('request-section').hidden = true; $('confirmation').hidden = true;
    document.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => selectRoom(button.dataset.option)));
    if (preferredRoom && options.some(room => room.id === preferredRoom)) selectRoom(preferredRoom);
    persist();
  });
  function selectRoom(id) {
    selectedRoom = roomData.find(room => room.id === id); preferredRoom = id;
    document.querySelectorAll('[data-option]').forEach(button => { const selected = button.dataset.option === id; button.setAttribute('aria-pressed', String(selected)); button.textContent = selected ? 'ELEGIDA' : 'ELEGIR'; });
    $('selected-summary').textContent = `${selectedRoom.name} · ${currentStay.nights} ${currentStay.nights === 1 ? 'noche' : 'noches'} · ${formatCOP(selectedRoom.rate*currentStay.nights)} de referencia`;
    $('request-section').hidden = false; $('confirmation').hidden = true; persist();
  }
  $('request-form').addEventListener('submit', event => {
    event.preventDefault(); if (!currentStay || !selectedRoom || !event.currentTarget.reportValidity()) return;
    const data = new FormData(event.currentTarget);
    const message = `Hola, quisiera solicitar una reserva en La Solera del Pozo.\n\nAlojamiento: ${selectedRoom.name}\nLlegada: ${currentStay.arrival}\nSalida: ${currentStay.departure}\nNoches: ${currentStay.nights}\nHuéspedes: ${currentStay.adults} adultos, ${currentStay.children} niños\nTarifa de referencia del prototipo: ${formatCOP(selectedRoom.rate*currentStay.nights)} (${formatUSD(selectedRoom.rate*currentStay.nights)})\n\nNombre: ${data.get('name')}\nCorreo: ${data.get('email')}\nTeléfono: ${data.get('phone')}\nNotas: ${data.get('notes') || 'Sin notas'}`;
    $('whatsapp-link').href = 'https://wa.me/573204109221?text=' + encodeURIComponent(message);
    $('email-link').href = 'mailto:reservas@lasoleradelpozo.com?subject=' + encodeURIComponent('Solicitud de reserva · La Solera del Pozo') + '&body=' + encodeURIComponent(message);
    $('confirmation').hidden = false; $('confirmation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'nearest'});
  });
}
