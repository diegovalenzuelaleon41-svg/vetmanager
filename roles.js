const roleViews = {
  Veterinario: { home:'Mi jornada clínica', pages:['calendario','pacientes','clientes','fichas','inventario','configuracion'] },
  Recepcionista: { home:'Panel de recepción', pages:['calendario','pacientes','clientes','ventas','configuracion'] }
};
function roleNavigation() {
  if (state.role === 'Proveedor') return supplierNavigation;
  if (state.role === 'Cliente') return [
    ['Mi cuenta',[['inicio','Mi portal','home'],['mis-mascotas','Mis mascotas','paw'],['mis-citas','Mis citas','calendar']]],
    ['Salud y bienestar',[['/cliente/farmacia','Farmacia veterinaria','medical'],['/cliente/recetas','Mis recetas e indicaciones','file'],['mis-registros','Historial clínico autorizado','file'],['mis-controles','Vacunas y controles','calendar']]],
    ['Gestión comercial',[['mis-presupuestos','Mis presupuestos','file'],['mis-solicitudes','Mis solicitudes','bag'],['mis-pagos','Mis pagos','card']]],
    ['Preferencias',[['mis-notificaciones','Notificaciones','bell'],['configuracion','Configuración','settings'],['ayuda','Ayuda y contacto','users']]]
  ];
  const profile = roleViews[state.role];
  if (!profile) return nav;
  return nav.map(([label,items]) => [
    label,items.filter(([path]) => path === 'inicio' || profile.pages.includes(path))
      .map((item) => item[0] === 'inicio' ? ['inicio',profile.home,item[2]] : item)
  ]).filter((group) => group[1].length);
}
const emptyRoleList = (text) => `<p class="empty">${text}</p>`;
const pendingAgenda = () => demo.appointments.filter((item) => item.date >= demo.today && item.status === 'Pendiente')
  .sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
const portalOwner = () => owner(state.account?.id || 'u1');
const portalPets = () => demo.patients.filter((item) => item.owner === portalOwner().id);
const selectedPortalPet = (pets = portalPets()) => pets.find((pet) => pet.id === state.portalPetId) || pets[0];
const portalAppointments = () => demo.appointments.filter((item) => portalPets().some((pet) => pet.id === item.patient))
  .sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
const portalSales = () => state.account ? [] : demo.sales.filter((item) => item.customer === portalOwner().name);
const appointmentSummary = (item) => listRow('calendar',`${esc(patient(item.patient).name)} · ${item.service}`,`${date(item.date)} · ${item.time} · ${demo.staff[item.vet].name}`,status(item.status),`appointment|${item.id}`);
const demoDate = () => `<span class="date">Jueves, ${date(demo.today)}</span>`;
const dashboards = {
  Veterinario() {
    const agenda = dayAgenda().filter((item) => item.vet === 0);
    return head('Mi jornada clínica','Dra. Valentina Silva · Turno de 09:00 a 14:00',link('calendario','Abrir calendario'),demoDate())
      + metrics(metric('calendar','Mis citas de hoy',agenda.length,'En mi turno'),metric('check','Citas confirmadas',agenda.filter((item) => item.status === 'Confirmada').length,'Atenciones previstas'),metric('paw','Pacientes de mi agenda',new Set(agenda.map((item) => item.patient)).size,'Citas activas del día'))
      + `<div class="grid">${panel('Agenda de mi turno',body(agenda.map(agendaRow).join('') || emptyRoleList('No tienes citas programadas hoy.')),'','priority')}
      ${panel('Preparar consultas',body(agenda.map((item) => {
        const pet = patient(item.patient);
        return listRow('file',esc(pet.name),`${item.service} · Último registro el ${date(pet.seen)}`,icon('chevron'),`patient|${pet.id}|Historial clínico`);
      }).join('') || emptyRoleList('Las fichas de tus próximas citas aparecerán aquí.')),link('fichas','Ver fichas'))}</div>`;
  },
  Recepcionista() {
    const pending = pendingAgenda();
    return head('Panel de recepción','Coordina las reservas, la llegada de pacientes y los pagos pendientes.',action('appointment-new','Nueva cita','plus','primary'),demoDate())
      + metrics(metric('calendar','Reservas de hoy',dayAgenda().length,'Agenda de la clínica'),metric('bell','Por confirmar',pending.length,'Requieren seguimiento'),metric('users','Propietarios',demo.clients.length,'Directorio de recepción'))
      + `<div class="grid">${panel('Confirmaciones pendientes',body(pending.map(appointmentSummary).join('') || emptyRoleList('No hay reservas pendientes de confirmación.')),'','priority')}
      ${panel('Agenda de atención',body(dayAgenda().map(agendaRow).join('') || emptyRoleList('No hay reservas para hoy.')),link('calendario','Abrir agenda'))}</div>`
      + panel('Gestión de clientes',body(`<div class="actions">${link('clientes','Buscar propietario')}${link('pacientes','Buscar paciente')}${link('ventas','Ver ventas y pagos')}</div>`));
  }
};
layouts['mis-mascotas'] = () => head('Mis mascotas','Consulta el perfil y los controles de tus mascotas.',action('pet-new','Añadir mascota','plus','primary'))
  + (`<div class="cards">${portalPets().map((item) => `<article class="panel">${petPhoto(item)}${body(`<h2>${esc(item.name)}</h2><p>${esc(item.species)} · ${item.age}</p>${details([['Última consulta',date(item.seen)],['Próximo control',date(item.next)]])}${action(`patient|${item.id}`,'Ver perfil','chevron')}`)}</article>`).join('') || emptyRoleList('Añade tu primera mascota para consultar su perfil aquí.')}</div>`);
layouts['mis-citas'] = () => head('Mis citas','Solicita una cita y revisa si la clínica la ha confirmado.',action('appointment-new','Solicitar cita','plus','primary'))
  + panel('Reservas',body(portalAppointments().map(appointmentSummary).join('') || emptyRoleList('Todavía no tienes reservas en la muestra.')));
