const services = ['Consulta','Control','Vacuna'];
const vets = () => demo.staff.slice(0,2).map((item,i) => [i,item.name]);
const patientOptions = () => demo.patients.map((item) => [item.id,item.name]);
const isoLocal = (day) => `${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,'0')}-${String(day.getDate()).padStart(2,'0')}`;
const shiftDate = (iso,days) => {
  const day = new Date(`${iso}T12:00:00`);
  day.setDate(day.getDate()+days);
  return isoLocal(day);
};
const monday = (iso) => shiftDate(iso,-((new Date(`${iso}T12:00:00`).getDay()+6)%7));
const nextMonth = (iso,offset) => {
  const day = new Date(`${iso.slice(0,7)}-01T12:00:00`);
  day.setMonth(day.getMonth()+offset);
  return isoLocal(day);
};
const calendarMode = () => state.tab.calendario || 'Semana';
const slots = Array.from({length:18},(_,i) => `${String(9+Math.floor(i/2)).padStart(2,'0')}:${i%2 ? '30' : '00'}`);
const weekday = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const eventBlock = (item) => `<button type="button" class="event ${item.service.toLowerCase()} ${item.status.toLowerCase()}" title="${item.status} · ${demo.staff[item.vet].name}" data-action="appointment|${item.id}">${item.time} ${patient(item.patient).name}<br>${item.service} · ${item.status}</button>`;
const inVetShift = (iso,time,vet) => {
  const day = new Date(`${iso}T12:00:00`).getDay();
  return day >= 1 && day <= 5 && (vet === 0 ? time >= '09:00' && time < '14:00' : time >= '13:00' && time < '18:00');
};
const availableSlot = (iso,time,vet,id) => inVetShift(iso,time,vet) && !demo.appointments.some((item) => item.id !== id && item.date === iso && item.time === time && item.vet === vet && item.status !== 'Cancelada');
layouts.calendario = () => {
  const showing = calendarMode();
  const entries = demo.appointments.filter((item) => (!filters().vet || String(item.vet) === filters().vet) && (!filters().service || item.service === filters().service)).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  const start = monday(state.date);
  const range = showing === 'Mes' ? new Intl.DateTimeFormat('es-CL',{month:'long',year:'numeric'}).format(new Date(`${state.date}T12:00:00`)) : showing === 'Día' ? date(state.date) : `${date(start)} al ${date(shiftDate(start,6))}`;
  return head('Calendario','Organiza la agenda clínica y revisa la disponibilidad del equipo.',action('appointment-new','Nueva cita','plus','primary'))
    + toolsFor(tabs('calendario',['Semana','Día','Mes','Agenda']),filter('vet','Todos los veterinarios',vets())+filter('service','Todos los servicios',services))
    + toolsFor(`<div class="row">${iconButton('calendar-prev','Periodo anterior','left')}<strong>${range}</strong>${iconButton('calendar-next','Periodo siguiente','chevron')}</div>`,action('calendar-today','Hoy')+`<input type="date" aria-label="Fecha del calendario" data-filter="date" value="${state.date}">`)
    + '<p class="notice">Horario de atención de lunes a viernes. Valentina Silva 09:00–14:00 y Sebastián Pérez 13:00–18:00.</p>'
    + panel(showing === 'Agenda' ? 'Citas de la semana' : 'Reservas',calendarView(showing,entries,start));
};
function calendarView(mode,entries,start) {
  if (mode === 'Agenda') return table(['Fecha','Hora','Paciente','Profesional','Servicio','Estado','Acciones'],entries.filter((item) => item.date >= start && item.date <= shiftDate(start,6)).map((item) => [date(item.date),item.time,patient(item.patient).name,demo.staff[item.vet].name,item.service,status(item.status),action(`appointment|${item.id}`,'Ver cita')]));
  if (mode === 'Mes') {
    const monthStart = nextMonth(state.date,0);
    const origin = monday(monthStart);
    const days = Array.from({length:42},(_,i) => shiftDate(origin,i));
    return `<div class="calendar-scroll" tabindex="0"><div class="calendar-grid" style="grid-template-columns:repeat(7,minmax(0,1fr))">${weekday.map((day) => `<div class="weekday">${day}</div>`).join('')}${days.map((iso) => `<div class="month-cell ${iso.slice(0,7) === monthStart.slice(0,7) ? '' : 'other-month'}"><button type="button" class="time-slot" aria-label="Ver ${date(iso)}" data-action="calendar-day|${iso}">${Number(iso.slice(-2))}</button>${entries.filter((item) => item.date === iso).map(eventBlock).join('')}</div>`).join('')}</div></div>`;
  }
  const days = mode === 'Día' ? [state.date] : Array.from({length:7},(_,i) => shiftDate(start,i));
  return `<div class="calendar-scroll" tabindex="0"><div class="calendar-grid ${mode === 'Día' ? 'daily' : ''}" style="grid-template-columns:57px repeat(${days.length},minmax(0,1fr))">
    <div class="weekday">Hora</div>${days.map((iso) => `<div class="weekday">${weekday[(new Date(`${iso}T12:00:00`).getDay()+6)%7]} ${iso.slice(-2)}</div>`).join('')}
    ${slots.map((time) => `<div class="hour">${time}</div>${days.map((iso) => {
      const found = entries.filter((item) => item.date === iso && item.time === time);
      const availableVet = vets().find(([vet]) => (!filters().vet || String(vet) === filters().vet) && availableSlot(iso,time,vet));
      return `<div>${found.map(eventBlock).join('')}${availableVet ? `<button type="button" class="time-slot" title="${availableVet[1]}" aria-label="Nueva cita con ${availableVet[1]} el ${date(iso)} a las ${time}" data-action="appointment-slot|${iso}|${time}|${availableVet[0]}">Disponible</button>` : ''}</div>`;
    }).join('')}`).join('')}</div></div>`;
}
const petPhoto = (item) => `<img class="pet-photo" loading="lazy" src="${item.photo}" alt="Fotografía ilustrativa de ${item.name}"><div class="pet-placeholder" hidden>${icon('paw')}</div>`;
layouts.pacientes = () => head('Pacientes','Consulta el registro de mascotas y sus próximos controles.',link('clientes','Ver propietarios'))
  + toolsFor(search('Buscar mascota o propietario')+filter('species','Todas las especies',['Canina','Felina']))
  + patientCards();
function patientCards() {
  const items = demo.patients.filter((item) => matches(item.name,owner(item.owner).name) && (!filters().species || filters().species === item.species));
  return items.length ? `<div class="cards">${items.map((item) => `<article class="panel">${petPhoto(item)}${body(`<div class="row"><h2>${item.name}</h2>${pill(item.species)}</div><p>${item.age} · ${owner(item.owner).name}</p>${details([['Última consulta',date(item.seen)],['Próximo control',date(item.next)]])}${action(`patient|${item.id}`,'Abrir perfil','chevron')}`)}</article>`).join('')}</div>` : '<p class="empty">No hay mascotas que coincidan con la búsqueda.</p>';
}
layouts.clientes = () => head('Clientes','Consulta propietarios, datos de contacto ficticios y mascotas asociadas.',state.role !== 'Veterinario' ? action('owner-new','Registrar propietario','plus','primary') : '')
  + toolsFor(search('Buscar propietario, comuna o mascota'))
  + panel('Registro de propietarios',table(['Propietario','Comuna','Correo','Teléfono','Mascotas','Acciones'],demo.clients.filter((item) => matches(item.name,item.commune,...demo.patients.filter((pet) => pet.owner === item.id).map((pet) => pet.name))).map((item) => [
    esc(item.name),esc(item.commune),esc(item.email),esc(item.phone),demo.patients.filter((pet) => pet.owner === item.id).map((pet) => pet.name).join(', ') || '—',action(`owner|${item.id}`,'Ver propietario')
  ])));
layouts.fichas = () => head('Fichas clínicas','Explora registros clínicos ficticios por paciente.')
  + toolsFor(search('Buscar paciente o propietario'))
  + panel('Historial clínico',table(['Paciente','Propietario','Última consulta','Registro','Acciones'],demo.patients.filter((item) => matches(item.name,owner(item.owner).name)).map((item) => [item.name,owner(item.owner).name,date(item.seen),item.note,action(`patient|${item.id}|Historial clínico`,'Ver ficha')])));
layouts.personal = () => head('Personal','Consulta el equipo ficticio y sus horarios de atención.',link('calendario','Ver agenda'))
  + panel('Equipo de la clínica',table(['Profesional','Función','Horario semanal'],demo.staff.map((item) => [item.name,item.role,item.hours])));
const salesTotal = () => demo.sales.filter((item) => item.status === 'Pagado').reduce((sum,item) => sum+item.total,0);
layouts.ventas = () => head('Ventas y pagos','Revisa presupuestos, servicios y transacciones de la demostración.')
  + metrics(metric('card','Total pagado',clp(salesTotal()),'Movimientos de la muestra'),metric('file','Presupuestos',demo.sales.filter((item) => item.type === 'Presupuesto').length,'Incluye pendientes y anulados'),metric('check','Servicios',demo.sales.filter((item) => item.type === 'Servicio').length,'Servicios registrados'))
  + tabs('ventas',['Todas','Presupuestos','Servicios','Historial de pagos','Integraciones posibles']) + salesView();
function salesView() {
  const view = state.tab.ventas || 'Todas';
  if (view === 'Integraciones posibles') return `<div class="cards">${['Webpay','Mercado Pago','Flow'].map((name) => panel(name,body('<p>Alternativa para una eventual integración de pagos.</p>'),pill('Propuesta','info'))).join('')}</div>`;
  const paidOnly = view === 'Historial de pagos';
  const visible = demo.sales.filter((item) => {
    if (paidOnly && item.status !== 'Pagado') return false;
    if (view === 'Presupuestos' && item.type !== 'Presupuesto') return false;
    if (view === 'Servicios' && item.type !== 'Servicio') return false;
    return matches(item.customer,item.service,item.id) && (paidOnly || !filters().status || item.status === filters().status);
  }).sort((a,b) => b.date.localeCompare(a.date));
  return toolsFor(search('Buscar cliente, servicio o folio')+(paidOnly ? '' : filter('status','Todos los estados',['Pagado','Pendiente','Anulado'])))
    + panel(paidOnly ? 'Pagos registrados' : 'Registro comercial',table(['Folio','Cliente','Servicio','Tipo','Monto','Fecha','Estado','Acciones'],visible.map((item) => [item.id,esc(item.customer),item.service,item.type,clp(item.total),date(item.date),status(item.status),action(`sale|${item.id}`,'Ver movimiento')])));
}
layouts.finanzas = () => head('Finanzas y reportes','Consulta cifras financieras ilustrativas y el resumen comercial de la muestra.')
  + metrics(metric('chart','Ingresos de diciembre',clp(demo.revenue.at(-1)),'Serie mensual simulada'),metric('card','Pagos registrados',clp(salesTotal()),'Muestra de transacciones'),metric('bag','Compras abiertas',clp(openOrders().reduce((total,item) => total+orderTotal(item),0)),'Estimación de abastecimiento'))
  + `<div class="grid">${panel('Ingresos de julio a diciembre',body(chart()))}${panel('Registro comercial',body('<p>Consulta el detalle de presupuestos, servicios y estados de pago.</p>'),link('ventas','Ver ventas'))}</div>`;
layouts.configuracion = () => head('Configuración','Consulta las preferencias de esta demostración.',action('roles','Cambiar rol','users','primary'))
  + panel('Preferencias de visualización',body(details([['Rol visual',state.role],['Idioma','Español (Chile)'],['Moneda','Peso chileno (CLP)'],['Formato de fecha','DD/MM/AAAA']])),link('login','Pantallas de acceso'));
function auth(mode) {
  const title = {login:'Inicio de sesión',registro:'Crear cuenta',recuperar:'Recuperar contraseña'}[mode];
  return `<main class="auth" id="main"><div class="auth-brand"><a class="brand" href="#inicio"><span class="brand-mark">${icon('paw')}</span>VetManager</a><h1>Gestión veterinaria</h1><p>Explora una clínica de demostración con datos ficticios.</p></div><div class="auth-form"><section class="panel"><header class="panel-head"><h2>${title}</h2></header>${body(`<form data-form="auth"><p class="muted">Usa datos de ejemplo para recorrer la maqueta.</p>${mode === 'registro' ? '<label>Nombre de ejemplo<input name="name" required placeholder="Usuario de prueba" autocomplete="off"></label>' : ''}<label>Correo de ejemplo<input name="email" type="email" value="demo@example.test" required autocomplete="off"></label>${mode === 'recuperar' ? '' : `<label>Clave de ejemplo<input name="password" type="password" value="vet-demo" required autocomplete="off"></label><label>Rol de demostración<select name="role">${choose(roles,state.role)}</select></label>`}<button class="btn primary" type="submit">${mode === 'recuperar' ? 'Simular recuperación' : 'Entrar a la demostración'}</button></form><div class="auth-links"><a href="#login">Inicio de sesión</a><a href="#registro">Registro</a><a href="#recuperar">Recuperar contraseña</a><a href="#inicio">Volver al panel</a></div>`)}</section></div></main>`;
}
