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
const eventBlock = (item) => `<button type="button" class="event ${item.service.toLowerCase()} ${item.status.toLowerCase()}" title="${item.status} · ${demo.staff[item.vet].name}" data-action="appointment|${item.id}">${item.time} ${esc(patient(item.patient).name)}<br>${item.service} · ${item.status}</button>`;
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
  if (mode === 'Agenda') return table(['Fecha','Hora','Paciente','Profesional','Servicio','Estado','Acciones'],entries.filter((item) => item.date >= start && item.date <= shiftDate(start,6)).map((item) => [date(item.date),item.time,esc(patient(item.patient).name),demo.staff[item.vet].name,item.service,status(item.status),action(`appointment|${item.id}`,'Ver cita')]));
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
const petPhoto = (item) => (item.photo ? `<img class="pet-photo" loading="lazy" src="${esc(item.photo)}" alt="Foto de ${esc(item.name)}">` : '')
  + `<div class="pet-placeholder" aria-hidden="true" ${item.photo ? 'hidden' : ''}>${icon('paw')}</div>`;
layouts.pacientes = () => head('Pacientes','Consulta el registro de mascotas y sus próximos controles.',link('clientes','Ver propietarios'))
  + toolsFor(search('Buscar mascota o propietario')+filter('species','Todas las especies',['Canina','Felina']))
  + patientCards();
function patientCards() {
  const items = demo.patients.filter((item) => matches(item.name,owner(item.owner).name) && (!filters().species || filters().species === item.species));
  return items.length ? `<div class="cards">${items.map((item) => `<article class="panel">${petPhoto(item)}${body(`<div class="row"><h2>${esc(item.name)}</h2>${pill(item.species)}</div><p>${item.age} · ${esc(owner(item.owner).name)}</p>${details([['Última consulta',date(item.seen)],['Próximo control',date(item.next)]])}${action(`patient|${item.id}`,'Abrir perfil','chevron')}`)}</article>`).join('')}</div>` : '<p class="empty">No hay mascotas que coincidan con la búsqueda.</p>';
}
layouts.clientes = () => head('Clientes','Consulta propietarios, datos de contacto ficticios y mascotas asociadas.',state.role !== 'Veterinario' ? action('owner-new','Registrar propietario','plus','primary') : '')
  + toolsFor(search('Buscar propietario, comuna o mascota'))
  + panel('Registro de propietarios',table(['Propietario','Comuna','Correo','Teléfono','Mascotas','Acciones'],demo.clients.filter((item) => matches(item.name,item.commune,...demo.patients.filter((pet) => pet.owner === item.id).map((pet) => pet.name))).map((item) => [
    esc(item.name),esc(item.commune),esc(item.email),esc(item.phone),demo.patients.filter((pet) => pet.owner === item.id).map((pet) => esc(pet.name)).join(', ') || '—',action(`owner|${item.id}`,'Ver propietario')
  ])));
layouts.fichas = () => head('Fichas clínicas','Explora registros clínicos ficticios por paciente.')
  + toolsFor(search('Buscar paciente o propietario'))
  + panel('Historial clínico',table(['Paciente','Propietario','Última consulta','Registro','Acciones'],demo.patients.filter((item) => matches(item.name,owner(item.owner).name)).map((item) => [esc(item.name),esc(owner(item.owner).name),date(item.seen),item.note || 'Sin registros',action(`patient|${item.id}|Historial clínico`,'Ver ficha')])));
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
  const title = {login:'Inicia sesión',registro:'Crea tu cuenta',recuperar:'Recuperar contraseña'}[mode];
  const passwordField = (name,label,isNew) => `<div><label for="access-${name}">${label}</label><div class="access-password"><input id="access-${name}" name="${name}" type="password" autocomplete="${isNew ? 'new-password' : 'current-password'}" maxlength="128" ${isNew ? 'minlength="8" aria-describedby="access-password-hint"' : ''} required><button class="btn quiet" type="button" data-action="toggle-password|${name}" aria-controls="access-${name}" aria-label="Mostrar ${label.toLowerCase()}">Mostrar</button></div></div>`;
  const emailField = '<label>Correo electrónico<input name="email" type="email" autocomplete="email" maxlength="254" required></label>';
  const fields = {
    login:emailField+passwordField('password','Contraseña',false),
    registro:'<label>Nombre completo<input name="name" required autocomplete="name" maxlength="80"></label>'+emailField+passwordField('password','Contraseña',true)+'<small id="access-password-hint">Usa al menos 8 caracteres y una contraseña de prueba.</small>'+passwordField('confirm','Confirmar contraseña',true),
    recuperar:emailField,
  };
  const labels = {login:'Iniciar sesión',registro:'Crear cuenta',recuperar:'Simular recuperación'};
  return `<main class="reference-stage access-stage" id="main" tabindex="-1">
    <section class="access-window" aria-labelledby="access-title">
      <div class="access-brand"><span class="brand-mark">${icon('paw')}</span>VetManager</div>
      <div class="access-body">
        <h1 id="access-title">${title}</h1>
        <p>${mode === 'recuperar' ? 'La recuperación es una simulación y no envía correos.' : 'Acceso local de prueba para el portal veterinario.'}</p>
        <form data-form="auth" data-mode="${mode}">
          ${fields[mode]}
          <p class="form-error" role="alert" hidden></p>
          <button class="btn primary access-submit" type="submit">${labels[mode]}${icon('chevron')}</button>
        </form>
        <nav class="auth-links" aria-label="Opciones de acceso">
          ${mode !== 'login' ? '<a href="#login">Volver al acceso</a>' : '<a href="#registro">Crear cuenta</a><a href="#recuperar">Olvidé mi contraseña</a>'}
        </nav>
        ${mode === 'login' ? `<form class="access-demo" data-form="demo-access">
          <label>Perfil de demostración<select name="role">${choose(roles,state.role)}</select></label>
          <button class="btn access-submit" type="submit">Entrar a la demo${icon('chevron')}</button>
        </form>` : ''}
      </div>
    </section>
  </main>`;
}
