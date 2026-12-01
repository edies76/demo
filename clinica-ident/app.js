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
const serviceSelect = $('service');
for (const [name] of services) {
  for (const select of [serviceSelect, $('quick-service')]) select.add(new Option(name, name));
}
$('service-list').innerHTML = services.map(([name,sub,detail], i) => `<article class="service-item"><button type="button" aria-expanded="false" aria-controls="service-detail-${i}"><span class="service-index">0${i+1} /</span><span class="service-name">${name}</span><span class="service-sub">${sub}</span><span class="service-plus" aria-hidden="true">+</span></button><div class="service-detail" id="service-detail-${i}" hidden><p>${detail}</p><a href="#agenda" data-service="${name}">Solicitar valoración ↗</a></div></article>`).join('');
document.querySelectorAll('.service-item button').forEach(button => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  $(button.getAttribute('aria-controls')).hidden = open;
  button.querySelector('.service-plus').textContent = open ? '+' : '−';
}));
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {serviceSelect.value = link.dataset.service;}));
$('quick-service').addEventListener('change', event => {serviceSelect.value = event.target.value;});
const menu = document.querySelector('.menu-toggle');
menu.addEventListener('click', () => {const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); $('navigation').classList.toggle('open', !open);});
document.querySelectorAll('#navigation a').forEach(link => link.addEventListener('click', () => {menu.setAttribute('aria-expanded','false'); $('navigation').classList.remove('open');}));
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = null;
let selectedSlot = '';
const dateLabel = d => new Intl.DateTimeFormat('es-CO', {weekday:'long', day:'numeric', month:'long', year:'numeric'}).format(d);
function renderCalendar() {
  $('month-label').textContent = new Intl.DateTimeFormat('es-CO', {month:'long',year:'numeric'}).format(shownMonth);
  $('prev-month').disabled = shownMonth.getFullYear() === today.getFullYear() && shownMonth.getMonth() === today.getMonth();
  const first = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1);
  const count = new Date(shownMonth.getFullYear(), shownMonth.getMonth()+1, 0).getDate();
  const offset = (first.getDay()+6)%7;
  const calendar = $('calendar'); calendar.innerHTML = '';
  for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.className='empty';calendar.append(blank);}
  for(let day=1;day<=count;day++){
    const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), day);
    const button = document.createElement('button'); button.type='button'; button.textContent=day;
    button.disabled = date < today || date.getDay() === 0;
    button.setAttribute('aria-label', dateLabel(date));
    button.setAttribute('aria-pressed', String(!!selectedDate && date.getTime()===selectedDate.getTime()));
    if(selectedDate && date.getTime()===selectedDate.getTime()) button.classList.add('selected');
    button.addEventListener('click',()=>{selectedDate=date;selectedSlot='';$('date-error').textContent='';$('slot-error').textContent='';renderCalendar();renderSlots();});
    calendar.append(button);
  }
}
function renderSlots(){
  const slots = $('slots'); slots.innerHTML='';
  if(!selectedDate){slots.innerHTML='<p>Selecciona una fecha para ver los horarios.</p>';return;}
  const times = ['09:00','10:00','11:00'];
  if(selectedDate.getDay()!==6) times.push('14:00','15:00','16:00','17:00');
  times.forEach(time=>{const button=document.createElement('button');button.type='button';button.textContent=time;button.setAttribute('aria-pressed',String(time===selectedSlot));if(time===selectedSlot)button.classList.add('selected');button.addEventListener('click',()=>{selectedSlot=time;$('slot-error').textContent='';renderSlots();});slots.append(button);});
}
$('prev-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);renderCalendar();});
$('next-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);renderCalendar();});
$('booking-form').addEventListener('submit', event=>{
  event.preventDefault();
  $('date-error').textContent = selectedDate ? '' : 'Selecciona una fecha disponible.';
  $('slot-error').textContent = selectedSlot ? '' : 'Selecciona una hora disponible.';
  if(!event.currentTarget.reportValidity()) return;
  if(!selectedDate || selectedDate < today || selectedDate.getDay()===0 || !selectedSlot) return;
  const data={service:serviceSelect.value,date:dateLabel(selectedDate),time:selectedSlot,name:$('name').value.trim(),phone:$('phone').value.trim(),email:$('email').value.trim(),notes:$('notes').value.trim()};
  if(!data.name){$('name').setCustomValidity('Escribe tu nombre completo.');$('name').reportValidity();return;}
  $('name').setCustomValidity('');
  const summary=$('summary');summary.innerHTML='';
  [['Tratamiento',data.service],['Fecha',data.date],['Hora',data.time],['Nombre',data.name],['Celular',data.phone],['Correo',data.email],...(data.notes?[['Notas',data.notes]]:[])].forEach(([label,value])=>{const p=document.createElement('p');const strong=document.createElement('strong');strong.textContent=label+':';p.append(strong,document.createTextNode(' '+value));summary.append(p);});
  const message=`Hola, Clínica Ident. Quisiera solicitar una cita.\nTratamiento: ${data.service}\nFecha: ${data.date}\nHora: ${data.time}\nNombre: ${data.name}\nCelular: ${data.phone}\nCorreo: ${data.email}${data.notes?'\nNotas: '+data.notes:''}\nQuedo pendiente de la confirmación. Gracias.`;
  $('whatsapp-confirm').href='https://wa.me/573013814866?text='+encodeURIComponent(message);
  $('booking-form-wrap').hidden=true;$('confirmation').hidden=false;$('confirmation').scrollIntoView({behavior:'smooth',block:'center'});
});
$('name').addEventListener('input',()=> $('name').setCustomValidity(''));
$('edit-booking').addEventListener('click',()=>{$('confirmation').hidden=true;$('booking-form-wrap').hidden=false;});
renderCalendar();
