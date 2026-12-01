const services = [
  ['Diseño de sonrisa','Armonía y estética dental','Una valoración personalizada permite explorar alternativas estéticas de acuerdo con tu sonrisa y tus necesidades.'],
  ['Ortodoncia','Alineación para tu sonrisa','Conoce las opciones de brackets metálicos, cerámicos, linguales o alineadores transparentes durante tu valoración.'],
  ['Implantes dentales','Una opción para recuperar tu sonrisa','Los implantes pueden ser una alternativa para reemplazar dientes ausentes. Su indicación depende de una valoración clínica.'],
  ['Odontología general y preventiva','Cuidado para cada etapa','La revisión y el cuidado preventivo ayudan a mantener tu salud oral y a identificar necesidades a tiempo.'],
  ['Rehabilitación oral completa','Función y bienestar','Un plan de rehabilitación busca recuperar la función y la estética según las condiciones de cada paciente.'],
  ['Endodoncia especializada','Cuidado desde el interior','La endodoncia trata el interior del diente cuando su tejido pulpar requiere atención.'],
  ['Periodoncia y salud de encías','La base de una sonrisa sana','La valoración periodontal se enfoca en el cuidado de las encías y los tejidos que sostienen los dientes.']
];
const $ = id => document.getElementById(id);
const menu = document.querySelector('.menu-toggle');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); $('navigation').classList.toggle('open', !open); });
const list = $('service-list');
if (list) {
  list.innerHTML = services.map(([name,sub,detail], i) => `<article class="service-item"><button type="button" aria-expanded="false" aria-controls="service-detail-${i}"><span class="service-index">0${i+1} /</span><span class="service-name">${name}</span><span class="service-sub">${sub}</span><span class="service-plus" aria-hidden="true">+</span></button><div class="service-detail" id="service-detail-${i}" hidden><p>${detail}</p><a href="agenda.html?servicio=${encodeURIComponent(name)}">Solicitar valoración ↗</a></div></article>`).join('');
  list.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; button.setAttribute('aria-expanded', String(!open)); $(button.getAttribute('aria-controls')).hidden = open; button.querySelector('.service-plus').textContent = open ? '+' : '−'; }));
}
const form = $('booking-form');
if (form) {
  const serviceSelect = $('service');
  services.forEach(([name]) => serviceSelect.add(new Option(name, name)));
  const key = 'clinica-ident-agenda';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (_) { saved = {}; }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = null;
  let selectedSlot = '';
  const dateLabel = d => new Intl.DateTimeFormat('es-CO', {weekday:'long', day:'numeric', month:'long', year:'numeric'}).format(d);
  const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const slots = ['09:00','10:00','11:00','14:00','15:00','16:00','17:00'];
  const queryService = new URLSearchParams(location.search).get('servicio');
  serviceSelect.value = services.some(([name]) => name === queryService) ? queryService : (saved.service || '');
  for (const id of ['name','phone','email','notes']) $(id).value = saved[id] || '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(saved.date || '')) {
    const [y,m,d] = saved.date.split('-').map(Number); const date = new Date(y,m-1,d);
    if (dateKey(date) === saved.date && date >= today && date.getDay() !== 0 && date.getDay() !== 6) { selectedDate = date; shownMonth = new Date(y,m-1,1); selectedSlot = slots.includes(saved.time) ? saved.time : ''; }
  }
  function save() {
    const data = {service:serviceSelect.value,date:selectedDate ? dateKey(selectedDate) : '',time:selectedSlot};
    for (const id of ['name','phone','email','notes']) data[id] = $(id).value;
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) { /* The form still works when storage is unavailable. */ }
  }
  function renderCalendar() {
    $('month-label').textContent = new Intl.DateTimeFormat('es-CO',{month:'long',year:'numeric'}).format(shownMonth);
    $('prev-month').disabled = shownMonth.getFullYear() === today.getFullYear() && shownMonth.getMonth() === today.getMonth();
    const count = new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,0).getDate();
    const offset = (new Date(shownMonth.getFullYear(),shownMonth.getMonth(),1).getDay()+6)%7;
    const calendar = $('calendar'); calendar.replaceChildren();
    for (let i=0;i<offset;i++) { const blank=document.createElement('span'); blank.className='empty'; calendar.append(blank); }
    for (let day=1;day<=count;day++) {
      const date = new Date(shownMonth.getFullYear(),shownMonth.getMonth(),day); const button=document.createElement('button'); button.type='button'; button.textContent=day;
      button.disabled=date<today || date.getDay()===0 || date.getDay()===6;
      button.setAttribute('aria-label',dateLabel(date)); button.setAttribute('aria-pressed',String(!!selectedDate && date.getTime()===selectedDate.getTime()));
      if (selectedDate && date.getTime()===selectedDate.getTime()) button.classList.add('selected');
      button.addEventListener('click',()=>{selectedDate=date;selectedSlot='';$('date-error').textContent='';$('slot-error').textContent='';renderCalendar();renderSlots();save();}); calendar.append(button);
    }
  }
  function renderSlots() {
    const area=$('slots'); area.replaceChildren();
    if (!selectedDate) { const p=document.createElement('p');p.textContent='Selecciona una fecha para ver los horarios.';area.append(p);return; }
    slots.forEach(time=>{const button=document.createElement('button');button.type='button';button.textContent=time;button.setAttribute('aria-pressed',String(time===selectedSlot));if(time===selectedSlot)button.classList.add('selected');button.addEventListener('click',()=>{selectedSlot=time;$('slot-error').textContent='';renderSlots();save();});area.append(button);});
  }
  $('prev-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);renderCalendar();});
  $('next-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);renderCalendar();});
  form.addEventListener('input', save); form.addEventListener('change',save);
  form.addEventListener('submit',event=>{
    event.preventDefault(); $('date-error').textContent=selectedDate?'':'Selecciona una fecha disponible.'; $('slot-error').textContent=selectedSlot?'':'Selecciona una hora disponible.';
    if (!form.reportValidity()) return;
    if (!selectedDate || !selectedSlot) { (selectedDate ? $('slots') : $('calendar')).querySelector('button:not(:disabled)')?.focus(); return; }
    const data={service:serviceSelect.value,date:dateLabel(selectedDate),time:selectedSlot,name:$('name').value.trim(),phone:$('phone').value.trim(),email:$('email').value.trim(),notes:$('notes').value.trim()};
    if (!data.name) { $('name').setCustomValidity('Escribe tu nombre completo.'); $('name').reportValidity(); return; }
    const summary=$('summary'); summary.replaceChildren();
    [['Tratamiento',data.service],['Fecha',data.date],['Hora',data.time],['Nombre',data.name],['Celular',data.phone],['Correo',data.email],...(data.notes?[['Notas',data.notes]]:[])].forEach(([label,value])=>{const p=document.createElement('p');const strong=document.createElement('strong');strong.textContent=label+':';p.append(strong,document.createTextNode(' '+value));summary.append(p);});
    const message=`Hola, Clínica Ident. Quisiera solicitar una cita.\nTratamiento: ${data.service}\nFecha: ${data.date}\nHora: ${data.time}\nNombre: ${data.name}\nCelular: ${data.phone}\nCorreo: ${data.email}${data.notes?'\nNotas: '+data.notes:''}\nQuedo pendiente de la confirmación. Gracias.`;
    $('whatsapp-confirm').href='https://wa.me/573013814866?text='+encodeURIComponent(message); $('booking-form-wrap').hidden=true; $('confirmation').hidden=false; $('confirmation').setAttribute('tabindex','-1'); $('confirmation').focus(); save();
  });
  $('name').addEventListener('input',()=>$('name').setCustomValidity(''));
  $('edit-booking').addEventListener('click',()=>{$('confirmation').hidden=true;$('booking-form-wrap').hidden=false;serviceSelect.focus();});
  renderCalendar(); renderSlots();
}
