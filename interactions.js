let toastTimer;
let focusBeforeOverlay;
function notify(message) {
  const toast = document.querySelector('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; },4000);
}
function show(title,content,drawer=false) {
  if (!overlay.open) focusBeforeOverlay = document.activeElement;
  window.vetSpeciesField.unmount();
  overlay.className = drawer ? 'drawer' : '';
  overlay.innerHTML = `<header class="panel-head"><h2 id="overlay-title">${title}</h2>${iconButton('close-overlay','Cerrar','close')}</header><div class="dialog-body stack">${content}</div>`;
  if (!overlay.open) overlay.showModal();
  overlay.querySelector('button').focus();
  overlay.scrollTop = 0;
}
const field = (label,control) => `<label>${label}${control}</label>`;
const input = (name,type,value='',attrs='') => `<input name="${name}" type="${type}" value="${esc(value)}" ${attrs} required>`;
const select = (name,options,value) => `<select name="${name}" required>${choose(options,value)}</select>`;
const form = (key,content,label) => `<form data-form="${key}">${content}<p class="form-error" aria-live="polite" hidden></p><div class="actions"><button class="btn primary" type="submit">${label}</button>${action('close-overlay','Cerrar')}</div></form>`;
const existing = (key,value) => `<input type="hidden" name="${key}" value="${esc(value)}">`;
const buttons = (...items) => `<div class="actions">${items.join('')}</div>`;
const complete = (message) => {
  if (overlay.open) overlay.close();
  refresh();
  notify(message);
};
function refresh() {
  const active = document.activeElement;
  const filterKey = active?.dataset?.filter;
  const actionKey = active?.dataset?.action;
  const caret = filterKey === 'q' ? active.selectionStart : null;
  const offsets = [...app.querySelectorAll('.table-wrap,.calendar-scroll')].map((item) => item.scrollLeft);
  render();
  const target = filterKey ? app.querySelector(`[data-filter="${CSS.escape(filterKey)}"]`) : actionKey ? app.querySelector(`[data-action="${CSS.escape(actionKey)}"]`) : null;
  if (target) {
    target.focus({preventScroll:true});
    if (caret !== null) target.setSelectionRange(caret,caret);
  }
  app.querySelectorAll('.table-wrap,.calendar-scroll').forEach((item,i) => { item.scrollLeft = offsets[i] || 0; });
}
const screens = {
  roles() {
    if (state.account) {
      show('Mi cuenta',details([['Nombre',esc(state.account.name)],['Correo',esc(state.account.email)]])+buttons(action('sign-out','Cerrar sesión')));
      return;
    }
    show('Rol de demostración',form('role',`<p class="muted">Elige un rol para abrir su panel y recorrer su navegación.</p>${field('Rol',select('role',roles,state.role))}`,'Abrir panel')+buttons(action('sign-out','Cerrar sesión')));
  },
  notifications() {
    state.read = true;
    const trigger = app.querySelector('.notification-trigger');
    trigger.classList.remove('unread');
    const button = trigger.querySelector('button');
    button.setAttribute('aria-label','Notificaciones');
    button.title = 'Notificaciones';
    if (state.role === 'Cliente') {
      show('Notificaciones',portalAppointments().filter((item) => item.date >= demo.today && item.status !== 'Cancelada').map(appointmentSummary).join('') || emptyRoleList('No tienes avisos de citas pendientes.'),true);
      return;
    }
    if (state.role === 'Veterinario' || state.role === 'Recepcionista') {
      const entries = state.role === 'Veterinario' ? dayAgenda().filter((item) => item.vet === 0) : pendingAgenda();
      show('Notificaciones',entries.map(appointmentSummary).join('') || emptyRoleList('No hay avisos de agenda pendientes.'),true);
      return;
    }
    show('Notificaciones',listRow('alert','Existencias para revisar',`${lowStock().length} productos en el mínimo o agotados.`,icon('chevron'),'#inventario')
      + listRow('arrows','Cambios de costo pendientes',`${pendingPrices().length} registros de demostración.`,icon('chevron'),'#precios')
      + listRow('bag','Órdenes abiertas',`${openOrders().length} por recibir.`,icon('chevron'),'#ordenes'),true);
  },
  product(id) {
    const item = product(id);
    show(esc(item.name),`<p class="muted">${esc(item.sku)} · ${item.category} · ${provider(item.provider)}</p>
    ${details([['Estado',status(stock(item))],['Stock digital',item.stock],['Stock mínimo',item.min],['Conteo físico',item.physical],['Costo de compra',clp(item.cost)],['Precio de venta',clp(item.sale)],['Lote',esc(item.lot)],['Vencimiento',date(item.expires)]])}
    <h3>Ubicaciones</h3>${details(inventoryLocations.map((location) => [location,num(item.locations?.[location] ?? (location === 'Bodega' ? item.stock : 0))]))}
    <h3>Últimos movimientos</h3>${inventoryHistory(id)}${action(`reconcile|${id}`,'Conciliar existencias','arrows')}${action(`stock-movement|${id}`,'Registrar movimiento','plus')}`,true);
  },
  reconcile(id) {
    const item = product(id) || lowStock()[0] || demo.products[0];
    show('Conciliar inventario',form('reconcile',field('Producto',select('product',productOptions(),item.id))
      + details([['Stock digital',`<span data-stock>${item.stock}</span>`],['Diferencia',`<span data-difference>${signed(item.physical-item.stock)}</span>`]])
      + field('Cantidad física',input('qty','number',item.physical,'min="0" step="1" max="100000"')),'Aplicar ajuste'));
  },
  provider(id) {
    const item = get('providers',id);
    show(item.name,`<p class="notice">Catálogo y actividad comercial simulados.</p>${details([['Especialidad',item.category],['Última lista',date(item.updated)],['Estado',status(item.status)],['Referencia de contacto',item.email]])}
      <h3>Oferta comercial</h3><p>${item.offer}</p><h3>Catálogo ilustrativo</h3>${table(['Producto','SKU','Costo ilustrativo'],demo.products.filter((entry) => entry.provider === id).map((entry) => [esc(entry.name),esc(entry.sku),clp(entry.cost)]))}
      <h3>Historial de precios</h3>${priceRows(demo.changes.filter((entry) => entry.provider === id),false)}<h3>Órdenes de compra</h3>${orderRows(demo.orders.filter((entry) => entry.provider === id))}`,true);
  },
  price(id) {
    const item = get('changes',id);
    const current = product(item.product);
    show('Revisar cambio de costo',`<h3>${esc(current.name)} · ${provider(item.provider)}</h3>${details([['Costo actual en inventario',clp(current.cost)],['Costo nuevo',clp(item.after)],['Variación de lista',priceDelta(item,true)],['Precio de venta',clp(current.sale)],['Fecha',date(item.date)],['Estado',status(item.status)]])}
      ${item.status === 'Pendiente' ? buttons(action(`price-state|${id}|Aprobado`,'Aprobar cambio','check','primary'),action(`price-state|${id}|Rechazado`,'Rechazar cambio','close')) : ''}`,true);
  },
  'price-import'() {
    show('Importar lista de precios',form('import',`<p class="notice">Selecciona un archivo Excel o CSV para simular la validación. La vista previa usa filas de ejemplo.</p>${field('Proveedor',select('provider',providerOptions(),''))}${field('Archivo de lista','<input type="file" name="file" accept=".csv,.xls,.xlsx" required>')}`,'Preparar vista previa'));
  },
  order(id) {
    const item = get('orders',id);
    show(item.id,`${details([['Proveedor',provider(item.provider)],['Fecha',date(item.date)],['Total estimado',clp(orderTotal(item))],['Estado',status(item.status)]])}
      ${table(['Producto','Cantidad','Costo unitario'],item.lines.map((line) => [esc(product(line.product).name),line.qty,clp(line.cost)]))}
      ${item.status === 'Recibida' ? '<p class="notice">La recepción figura en el historial de inventario.</p>' : buttons(action(`receive-preview|${id}`,'Registrar recepción','box','primary'),item.status === 'Pendiente' ? action(`order-transit|${id}`,'Marcar en tránsito','truck') : '')}`,true);
  },
  'receive-preview'(id) {
    const item = get('orders',id);
    show(`Recibir ${id}`,`<p>Confirma las unidades que se sumarán al inventario de la demostración.</p>${table(['Producto','Stock actual','Recibido','Stock resultante'],item.lines.map((line) => {
      const currentStock = product(line.product).stock;
      return [esc(product(line.product).name),currentStock,line.qty,currentStock+line.qty];
    }))}${buttons(action(`receive|${id}`,'Confirmar recepción','check','primary'),action(`order|${id}`,'Volver a la orden'))}`);
  },
  'order-new'() {
    const vendor = demo.providers[0].id;
    show('Crear orden de compra',form('order',field('Proveedor',select('provider',providerOptions(),vendor))
      + `<div data-order-lines class="stack">${orderLine(vendor)}</div>${action('order-line','Añadir producto','plus')}
      <p class="muted">Las unidades se incorporan al confirmar la recepción.</p>`,'Crear orden'));
  },
  appointment(id) {
    const item = get('appointments',id);
    const pet = patient(item.patient);
    const isClient = state.role === 'Cliente';
    if (isClient && pet.owner !== portalOwner().id) return;
    const clientActions = item.date >= demo.today && item.status !== 'Cancelada'
      ? buttons(action(`appointment-edit|${id}`,'Solicitar cambio de horario','calendar'),action(`appointment-cancel-preview|${id}`,'Cancelar cita','close'))
      : '';
    show(`Cita de ${esc(pet.name)}`,details([['Paciente',esc(pet.name)],['Propietario',esc(owner(pet.owner).name)],['Profesional',demo.staff[item.vet].name],['Servicio',item.service],['Horario',`${date(item.date)} · ${item.time}`],['Reserva',status(item.status)]])
      + (isClient ? clientActions : item.finished ? buttons(action(`stock-movement||${id}`,'Consumo de insumos','box','primary')) : item.status === 'Cancelada' ? buttons(action(`appointment-edit|${id}`,'Reprogramar','calendar')) : buttons(item.status !== 'Confirmada' ? action(`appointment-state|${id}|Confirmada`,'Confirmar cita','check','primary') : action(`finish-attention|${id}`,'Finalizar atención','check','primary'),action(`appointment-edit|${id}`,'Reprogramar','calendar'),action(`appointment-state|${id}|Cancelada`,'Cancelar cita','close'))),true);
  },
  'appointment-cancel-preview'(id) {
    const item = get('appointments',id);
    show('Cancelar cita',`<p>Se cancelará la cita de <strong>${esc(patient(item.patient).name)}</strong> del ${date(item.date)} a las ${item.time}.</p>${buttons(action(`appointment-state|${id}|Cancelada`,'Confirmar cancelación','check','primary'),action(`appointment|${id}`,'Conservar cita'))}`);
  },
  'appointment-new'() { appointmentForm(); },
  'appointment-slot'(iso,time,vet) { appointmentForm(null,iso,time,vet); },
  'appointment-edit'(id) { appointmentForm(get('appointments',id)); },
  'pet-new'() {
    if (state.role !== 'Cliente') return;
    show('Añadir mascota',form('pet',`
      ${field('Nombre',input('name','text','','maxlength="60"'))}
      <div data-species-field></div>
      ${field('Edad en años',input('age','number','','min="0" step="1"'))}
      ${field('Raza',input('breed','text','','maxlength="60" placeholder="Ej. Mestiza"'))}
      <label class="portal-photo-field">Foto (opcional)
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" aria-describedby="pet-photo-hint">
        <small id="pet-photo-hint">JPG, PNG o WebP. Hasta 5 MB.</small>
      </label>`,'Añadir mascota'));
    window.vetSpeciesField.mount(overlay.querySelector('[data-species-field]'));
    overlay.querySelector('[name="name"]').focus();
  },
  patient(id,view='Información general') {
    const item = patient(id);
    if (!item || state.role === 'Cliente' && item.owner !== portalOwner().id) return;
    const views = ['Información general','Historial clínico','Vacunas','Exámenes','Próximas citas'];
    const controls = `<div class="tabs" role="group" aria-label="Secciones del perfil">${views.map((name) => `<button type="button" class="tab" aria-pressed="${view === name}" data-action="patient|${id}|${name}">${name}</button>`).join('')}</div>`;
    let content;
    if (!item.seen && ['Historial clínico','Vacunas','Exámenes'].includes(view)) {
      content = emptyRoleList('Todavía no hay registros para esta mascota.');
    } else if (view === 'Historial clínico') content = listRow('file',date(item.seen),item.note);
    else if (view === 'Vacunas') content = table(['Registro ficticio','Fecha','Estado'],[[item.species === 'Canina' ? 'Vacunación canina de ejemplo' : 'Vacunación felina de ejemplo',date(item.seen),pill('Registrada','good')]]);
    else if (view === 'Exámenes') content = table(['Examen ficticio','Fecha','Estado'],[['Perfil de rutina',date(item.seen),pill('Informe disponible','info')]]);
    else if (view === 'Próximas citas') content = demo.appointments.filter((entry) => entry.patient === id && entry.date >= demo.today && entry.status !== 'Cancelada').map((entry) => listRow('calendar',`${date(entry.date)} · ${entry.time}`,entry.service,status(entry.status),`appointment|${entry.id}`)).join('') || '<p class="empty">No hay citas próximas en la muestra.</p>';
    else content = petPhoto(item)+details([['Especie',esc(item.species)],['Raza',esc(item.breed || 'Sin registro')],['Edad',item.age],['Peso registrado',item.weightKg ? `${num(item.weightKg)} kg` : 'Sin registro'],['Propietario',esc(owner(item.owner).name)],['Última consulta',date(item.seen)],['Próximo control',date(item.next)]]);
    show(esc(item.name),`${controls}${content}`,true);
  },
  'owner-new'() {
    show('Registrar propietario',form('owner',`<p class="notice">Usa datos ficticios para completar el registro de demostración.</p>${field('Nombre ficticio',input('name','text','','maxlength="80"'))}${field('Comuna',input('commune','text','','maxlength="60"'))}${field('Correo ficticio',input('email','email','','placeholder="nombre@example.test" maxlength="120"'))}${field('Teléfono ficticio',input('phone','tel','','maxlength="24"'))}`,'Registrar propietario'));
  },
  owner(id) {
    const item = owner(id);
    const pets = demo.patients.filter((pet) => pet.owner === id);
    show(esc(item.name),details([['Comuna',esc(item.commune)],['Correo ficticio',esc(item.email)],['Teléfono ficticio',esc(item.phone)]])
      + '<h3>Mascotas asociadas</h3>'+(pets.map((pet) => listRow('paw',esc(pet.name),esc(pet.species),icon('chevron'),`patient|${pet.id}`)).join('') || '<p class="muted">Sin mascotas asociadas.</p>'),true);
  },
  sale(id) {
    const item = get('sales',id);
    show(id,details([['Cliente',item.customer],['Servicio',item.service],['Tipo',item.type],['Monto',clp(item.total)],['Fecha',date(item.date)],['Estado',status(item.status)]]),true);
  }
};
function appointmentForm(item,iso=state.date,time='09:00',vet=route() === 'calendario' ? filters().vet || 0 : 0) {
  if (state.role === 'Cliente') {
    const day = item?.date || demo.today;
    const professional = item?.vet ?? 0;
    const pet = item ? patient(item.patient) : selectedPortalPet();
    if (!pet) return screens['pet-new']();
    const service = item?.service || services[0];
    show(item ? 'Solicitar cambio de horario' : 'Solicitar cita',form('appointment',existing('id',item?.id || '')
      + field('Mascota',select('patient',portalPets().map((pet) => [pet.id,pet.name]),pet.id))
      + field('Motivo de la cita',select('service',serviceOptions(),service))
      + field('Profesional',select('vet',vets(),professional))
      + `<div class="form-grid">${field('Fecha',input('date','date',day,`min="${demo.today}"`))}${field('Horario disponible',`<select name="time" required>${clientTimeOptions(day,professional,item?.id,item?.time)}</select>`)}</div>`
      + `<div data-appointment-estimate aria-live="polite">${appointmentEstimate(estimateAppointment(service,pet))}</div>`
      + '<p class="muted">Al enviar la solicitud se creará un borrador en Mis presupuestos.</p>','Enviar solicitud'));
    return;
  }
  show(item ? 'Reprogramar cita' : 'Nueva cita',form('appointment',existing('id',item?.id || '')
    + field('Paciente',select('patient',patientOptions(),item?.patient))
    + field('Veterinario',select('vet',vets(),item?.vet ?? vet))
    + field('Servicio',select('service',services,item?.service || (route() === 'calendario' ? filters().service : '')))
    + `<div class="form-grid">${field('Fecha',input('date','date',item?.date || iso))}${field('Hora',input('time','time',item?.time || (Number(vet) === 1 && time < '13:00' ? '13:00' : time),'min="09:00" max="17:30" step="1800"'))}</div>`,item ? 'Guardar reprogramación' : 'Crear cita'));
}
function clientTimeOptions(day,vet,id,selected='') {
  const times = day >= demo.today ? slots.filter((time) => availableSlot(day,time,Number(vet),id)) : [];
  return choose([['',times.length ? 'Selecciona una hora' : 'Sin horarios para esta fecha'],...times],selected);
}
function orderLine(vendor) {
  return `<div class="form-grid" data-order-line>${field('Producto',select('product',productOptions(demo.products.filter((item) => item.provider === vendor))))}${field('Cantidad',input('qty','number',1,'min="1" max="100000" step="1"'))}</div>`;
}
function importPreview(values) {
  const file = values.get('file');
  if (!/\.(xlsx?|csv)$/i.test(file.name)) return 'Selecciona un archivo .xlsx, .xls o .csv.';
  const vendor = values.get('provider');
  const rows = demo.products.filter((item) => item.provider === vendor).map((item,i) => ({
    id:cryptoId('c'),product:item.id,provider:vendor,before:item.cost,after:Math.round(item.cost*(i % 2 ? .96 : 1.05)),date:demo.today,status:'Pendiente'
  }));
  show('Vista previa de importación',`<p><strong>${esc(file.name)}</strong> · ${provider(vendor)}</p><p class="notice">Ejemplo de validación con ${rows.length} filas simuladas.</p>${priceRows(rows,false)}${buttons(action('apply-import','Añadir a revisión','check','primary'),action('price-import','Cambiar archivo'))}`,true);
  state.preview = rows;
}
let seq = 0;
function cryptoId(prefix) { return `${prefix}-demo-${++seq}`; }
function openRole(role,destination='inicio',account=state.account) {
  if (!roles.includes(role)) return;
  if (account) role = 'Cliente';
  if (state.account?.id !== account?.id) state.portalPetId = null;
  state.account = account;
  useLocalPortalOwner(account);
  state.signedIn = true;
  state.entryDestination = 'inicio';
  try {
    if (account) {
      sessionStorage.setItem(accountSessionKey,account.id);
      sessionStorage.removeItem(demoSessionKey);
    } else {
      sessionStorage.setItem(demoSessionKey,role);
      sessionStorage.removeItem(accountSessionKey);
    }
  } catch { /* La sesión sigue activa en memoria. */ }
  state.role = role;
  state.read = false;
  state.mobile = false;
  if (overlay.open) overlay.close();
  if (route() === destination && location.hash) {
    render();
    window.scrollTo(0,0);
    const main = app.querySelector('main');
    main.tabIndex = -1;
    main.focus({preventScroll:true});
  } else location.hash = destination;
  notify(`Panel de ${role.toLowerCase()} abierto.`);
}
const forms = {
  async auth(values,authForm) {
    const mode = authForm.dataset.mode;
    if (mode === 'recuperar') {
      notify('Recuperación simulada. Puedes volver a iniciar sesión.');
      return;
    }
    const email = values.get('email').trim().toLowerCase();
    const password = values.get('password');
    const name = (values.get('name') || '').trim();
    if (mode === 'registro') {
      if (!name) return 'Escribe tu nombre completo.';
      if (password.length < 8) return 'Usa una contraseña de al menos 8 caracteres.';
      if (values.get('confirm') !== password) return 'Las contraseñas deben coincidir.';
    }
    try {
      const account = mode === 'registro'
        ? await registerLocalAccount({name,email,password})
        : await authenticateLocalAccount(email,password);
      if (!account) return mode === 'registro' ? 'Ya existe una cuenta local con ese correo.' : 'El correo o la contraseña son incorrectos.';
      if (authForm.isConnected) openRole('Cliente',state.entryDestination,account);
    } catch {
      return 'El acceso local no está disponible en este navegador. Puedes entrar a la demo.';
    }
  },
  'demo-access'(values) {
    openRole(values.get('role'),state.entryDestination,null);
  },
  role(values) {
    openRole(values.get('role'));
  },
  pet(values) {
    if (state.role !== 'Cliente') return 'Abre el portal de clientes para añadir una mascota.';
    const name = values.get('name').trim();
    const breed = values.get('breed').trim();
    const species = window.vetSpeciesField.resolve(values.get('species'), (values.get('customSpecies') || '').trim());
    const years = values.get('age');
    const age = Number(years);
    const photo = values.get('photo');
    if (!name || !breed || name.length > 60 || breed.length > 60) return 'Escribe un nombre y una raza de hasta 60 caracteres.';
    if (!species || species.length > 60) return 'Selecciona una especie o escribe su nombre (hasta 60 caracteres).';
    if (!years || !Number.isSafeInteger(age) || age < 0) return 'Indica la edad en años completos.';
    if (photo.name && (!['image/jpeg','image/png','image/webp'].includes(photo.type) || !photo.size || photo.size > 5 * 1024 * 1024)) {
      return 'Selecciona una foto JPG, PNG o WebP de hasta 5 MB.';
    }
    const pet = {
      id:cryptoId('v'), name, breed, species, age:`${age} ${age === 1 ? 'año' : 'años'}`,
      owner:portalOwner().id, photo:photo.name ? URL.createObjectURL(photo) : '',
    };
    demo.patients.push(pet);
    state.portalPetId = pet.id;
    complete(`${pet.name} se añadió a tus mascotas.`);
  },
  owner(values) {
    const fields = Object.fromEntries(['name','commune','email','phone'].map((key) => [key,values.get(key).trim()]));
    if (Object.values(fields).some((value) => !value)) return 'Completa todos los datos ficticios del propietario.';
    demo.clients.unshift({id:cryptoId('u'),...fields});
    state.filters.clientes = {};
    complete('Propietario registrado en la demostración.');
  },
  reconcile(values) {
    const item = product(values.get('product'));
    const count = Number(values.get('qty'));
    const difference = count-item.stock;
    recordStock(item,difference,'Conciliación física','Conteo físico conciliado');
    item.physical = count;
    complete(difference ? 'Ajuste guardado en inventario.' : 'Conteo registrado. Las existencias coinciden.');
  },
  import:importPreview,
  order(values) {
    const vendor = values.get('provider');
    const quantities = new Map();
    values.getAll('product').forEach((id,i) => quantities.set(id,(quantities.get(id) || 0)+Number(values.getAll('qty')[i])));
    const lines = [...quantities].map(([id,qty]) => ({product:id,qty,cost:product(id).cost}));
    const next = Math.max(...demo.orders.map((entry) => Number(entry.id.slice(3))))+1;
    const id = `OC-${String(next).padStart(4,'0')}`;
    demo.orders.unshift({id,provider:vendor,lines,date:demo.today,status:'Pendiente'});
    complete(`Orden ${id} creada.`);
  },
  appointment(values) {
    const id = values.get('id');
    const previous = get('appointments',id);
    const record = {id:id || cryptoId('a'), patient:values.get('patient'),vet:Number(values.get('vet')),service:values.get('service'),date:values.get('date'),time:values.get('time'),status:'Pendiente'};
    const isClient = state.role === 'Cliente';
    if (isClient && (record.date < demo.today || patient(record.patient)?.owner !== portalOwner().id || (previous && patient(previous.patient).owner !== portalOwner().id))) return 'Selecciona una mascota de tu cuenta y una fecha disponible.';
    if (!inVetShift(record.date,record.time,record.vet)) return `Elige un horario dentro del turno. ${demo.staff[record.vet].hours}.`;
    if (!availableSlot(record.date,record.time,record.vet,id)) return 'Ese profesional ya tiene una cita a esa hora.';
    if (isClient || previous?.estimate) {
      const estimate = previous?.estimate && previous.patient === record.patient && previous.service === record.service
        ? previous.estimate : estimateAppointment(record.service,patient(record.patient));
      record.estimate = {...estimate,professional:demo.staff[record.vet].name};
    }
    if (previous) Object.assign(previous,record);
    else demo.appointments.push(record);
    state.date = record.date;
    complete(isClient ? 'Solicitud enviada. El borrador está en Mis presupuestos.' : previous ? 'Cita reprogramada y pendiente de confirmación.' : 'Cita creada y pendiente de confirmación.');
  }
};
const commands = {
  'sign-out'() {
    try {
      sessionStorage.removeItem(accountSessionKey);
      sessionStorage.removeItem(demoSessionKey);
    } catch { /* El cierre también funciona en memoria. */ }
    Object.assign(state,{account:null,signedIn:false,role:'Cliente',portalPetId:null,entryDestination:'inicio',read:false,mobile:false});
    if (overlay.open) overlay.close();
    location.hash = 'login';
  },
  'toggle-password'(name) {
    const input = document.getElementById('access-'+name);
    const button = app.querySelector(`[data-action="toggle-password|${name}"]`);
    if (!input || !button) return;
    const showPassword = input.type === 'password';
    input.type = showPassword ? 'text' : 'password';
    button.textContent = showPassword ? 'Ocultar' : 'Mostrar';
    button.setAttribute('aria-label',`${button.textContent} ${input.labels[0].textContent.toLowerCase()}`);
  },
  'pet-select'(id) {
    if (state.role !== 'Cliente' || !portalPets().some((pet) => pet.id === id)) return;
    state.portalPetId = id;
    refresh();
  },
  sidebar() {
    if (mobileNavigation.matches) state.mobile = !state.mobile;
    else state.collapsed = !state.collapsed;
    refresh();
    if (state.mobile) app.querySelector('.sidebar nav a')?.focus();
  },
  'close-overlay'() { overlay.close(); },
  tab(key,value) { state.tab[key] = value; refresh(); },
  'calendar-prev'() { changePeriod(-1); },
  'calendar-next'() { changePeriod(1); },
  'calendar-today'() { state.date = demo.today; refresh(); },
  'calendar-day'(iso) { state.date = iso; state.tab.calendario = 'Día'; refresh(); },
  'appointment-state'(id,value) {
    const item = get('appointments',id);
    if (state.role === 'Cliente' && (value !== 'Cancelada' || patient(item.patient).owner !== portalOwner().id || item.date < demo.today)) return;
    item.status = value;
    complete(value === 'Confirmada' ? 'Cita confirmada.' : 'Cita cancelada.');
  },
  'price-state'(id,value) {
    const item = get('changes',id);
    if (item.status !== 'Pendiente') return;
    item.status = value;
    if (value === 'Aprobado') product(item.product).cost = item.after;
    complete(value === 'Aprobado' ? 'Costo de compra actualizado en inventario.' : 'Cambio de costo rechazado.');
  },
  'apply-import'() {
    if (!state.preview) return;
    demo.changes.unshift(...state.preview);
    state.preview = null;
    complete('Filas de ejemplo añadidas para revisión.');
  },
  'order-line'() {
    const orderForm = overlay.querySelector('[data-form="order"]');
    orderForm.querySelector('[data-order-lines]').insertAdjacentHTML('beforeend',orderLine(orderForm.elements.provider.value));
  },
  'order-transit'(id) {
    const item = get('orders',id);
    if (item.status !== 'Pendiente') return;
    item.status = 'En tránsito';
    complete(`Orden ${id} marcada en tránsito.`);
  },
  receive(id) {
    const item = get('orders',id);
    if (item.status === 'Recibida') return;
    item.status = 'Recibida';
    item.lines.forEach((line) => {
      const entry = product(line.product);
      recordStock(entry,line.qty,'Entrada por compra',`Recepción ${id}`,id);
      entry.physical += line.qty;
    });
    announce('Compras',`Orden ${id} recibida`,'ordenes','',`order|${id}`);
    complete(`Orden ${id} recibida. Inventario actualizado.`);
  }
};
function changePeriod(direction) {
  const mode = calendarMode();
  state.date = mode === 'Mes' ? nextMonth(state.date,direction) : shiftDate(state.date,(mode === 'Día' ? 1 : 7)*direction);
  refresh();
}
document.addEventListener('click',(event) => {
  const navigationLink = event.target.closest('.portal-sidebar a');
  if (state.mobile && navigationLink?.hash === location.hash) commands.sidebar();
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const [key,...args] = button.dataset.action.split('|');
  (commands[key] || screens[key])?.(...args);
});
document.addEventListener('submit',async (event) => {
  if (event.defaultPrevented) return;
  const handler = forms[event.target.dataset.form];
  if (!handler) return;
  event.preventDefault();
  const target = event.target;
  const submit = target.querySelector('[type="submit"]');
  const output = target.querySelector('.form-error');
  if (output) output.hidden = true;
  if (target.dataset.form === 'auth' && submit) submit.disabled = true;
  let error;
  try { error = await handler(new FormData(target),target); }
  finally { if (target.dataset.form === 'auth' && submit) submit.disabled = false; }
  if (error) {
    output.hidden = false;
    output.textContent = error;
  }
});
document.addEventListener('input',(event) => {
  const item = event.target;
  if (item.dataset.filter === 'q') {
    filters().q = item.value;
    refresh();
  }
  if (item.name === 'qty' && item.form?.dataset.form === 'reconcile') {
    const entry = product(item.form.elements.product.value);
    item.form.querySelector('[data-difference]').textContent = item.value === '' ? '—' : signed(Number(item.value)-entry.stock);
  }
});
document.addEventListener('change',(event) => {
  const item = event.target;
  const key = item.dataset.filter;
  if (state.role === 'Cliente' && item.form?.dataset.form === 'appointment' && ['vet','date'].includes(item.name)) {
    const fields = item.form.elements;
    fields.time.innerHTML = clientTimeOptions(fields.date.value,fields.vet.value,fields.id.value);
  }
  if (state.role === 'Cliente' && item.form?.dataset.form === 'appointment' && ['service','patient'].includes(item.name)) {
    const {service,patient:petField,id} = item.form.elements;
    const previous = get('appointments',id.value);
    const estimate = previous?.estimate && previous.patient === petField.value && previous.service === service.value
      ? previous.estimate : estimateAppointment(service.value,patient(petField.value));
    item.form.querySelector('[data-appointment-estimate]').innerHTML = appointmentEstimate(estimate);
  }
  if (key && key !== 'q') {
    if (key === 'date') {
      if (item.value) state.date = item.value;
    } else filters()[key] = item.value;
    refresh();
  }
  if (item.name === 'provider' && item.form?.dataset.form === 'order') item.form.querySelector('[data-order-lines]').innerHTML = orderLine(item.value);
  if (item.name === 'product' && item.form?.dataset.form === 'reconcile') {
    const entry = product(item.value);
    item.form.elements.qty.value = entry.physical;
    item.form.querySelector('[data-stock]').textContent = entry.stock;
    item.form.querySelector('[data-difference]').textContent = signed(entry.physical-entry.stock);
  }
});
document.addEventListener('error',(event) => {
  if (event.target.matches?.('.pet-photo')) {
    event.target.hidden = true;
    event.target.nextElementSibling.hidden = false;
  }
},true);
overlay.addEventListener('click',(event) => {
  if (event.target === overlay || event.target.closest('a[href^="#"]')) overlay.close();
});
overlay.addEventListener('close',() => {
  if (overlay.open) return;
  window.vetSpeciesField.unmount();
  if (focusBeforeOverlay?.isConnected) focusBeforeOverlay.focus();
  else if (app.querySelector('.portal-pet-option[aria-pressed="true"]')) app.querySelector('.portal-pet-option[aria-pressed="true"]').focus();
  else app.querySelector('main')?.setAttribute('tabindex','-1');
});
document.addEventListener('keydown',(event) => {
  if (event.key === 'Escape' && state.mobile && !overlay.open) {
    state.mobile = false;
    refresh();
    app.querySelector('[data-action="sidebar"]')?.focus();
  }
});
window.addEventListener('hashchange',() => {
  if (overlay.open) overlay.close();
  state.mobile = false;
  render();
  window.scrollTo(0,0);
  const main = app.querySelector('main');
  if (main) {
    main.tabIndex = -1;
    main.focus({preventScroll:true});
  }
});
mobileNavigation.addEventListener('change', () => {
  state.mobile = false;
  if (app.querySelector('.shell')) render();
});
