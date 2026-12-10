const pharmacyPath = '/cliente/farmacia';
const prescriptionsPath = '/cliente/recetas';
const dispensingOptions = ['Artículo de cuidado','Revisión profesional','Requiere receta veterinaria'];
const catalogCategories = ['Farmacia','Nutrición','Cuidado animal'];
const publicAvailability = (item) => item.stock === 0 ? 'Agotado' : item.stock <= item.min ? 'Disponibilidad limitada' : 'Disponible';
const publicItems = () => demo.products.filter((item) => item.catalog?.publication === 'Publicado' && item.catalog.review === 'Revisado');
const publicPath = (id) => pharmacyPath+'/producto/'+id;
const publicLink = (id,label='Ver información') => link(publicPath(id),label);
const availabilityBadge = (item) => pill(publicAvailability(item),item.stock === 0 ? 'bad' : item.stock <= item.min ? 'warn' : 'good');
const dispensingBadge = (item) => pill(item.catalog.dispensing,item.catalog.dispensing === dispensingOptions[0] ? '' : 'info');
const pharmacyRequestStates = ['Solicitud recibida','En revisión','Información pendiente','Confirmada por la clínica','Cancelada'];
demo.pharmacyRequests = [];
demo.pharmacyHistory = [];
demo.prescriptions = [
  {id:'doc-1',patient:'v1',vet:0,date:'2026-12-09',status:'Autorizado para Camila',title:'Indicaciones de control',product:'p1'},
  {id:'doc-2',patient:'v1',vet:1,date:'2026-11-19',status:'Autorizado para Camila',title:'Resumen de atención'}
];

const packshot = (art,alt) => `<div class="product-image packshot ${art}" role="img" aria-label="${esc(alt)}"></div>`;
const productArt = (item) => {
  const catalog = item.catalog;
  if (catalog.image) return `<img class="product-image" src="${esc(catalog.image)}" alt="Imagen ilustrativa de ${esc(item.name)}">`;
  if (['p1','p3','p5','p6'].includes(item.id)) return packshot(catalog.art,'Envase ficticio de '+item.name);
  return `<div class="product-art ${catalog.art || 'box'}" role="img" aria-label="Envase ficticio de ${esc(item.name)}"><div class="package"><span>${icon('paw')}${esc(catalog.brand)}</span><small>${esc(catalog.presentation)}</small></div></div>`;
};
const productCard = (item) => `<article class="product-card">${productArt(item)}<div class="product-copy">
  <span class="product-brand">${esc(item.catalog.brand)}</span><h3><a href="#${publicPath(item.id)}">${esc(item.name)}</a></h3>
  <p>${esc(item.catalog.presentation)}</p><p class="product-description">${esc(item.catalog.description)}</p>
  ${catalogPrice(item)}<div class="product-badges">${availabilityBadge(item)}${dispensingBadge(item)}</div>
  <small>Actualizado el ${date(item.catalog.updated)}</small>${publicLink(item.id)}
</div></article>`;
const productGrid = (items,mode='') => items.length
  ? `<div class="product-grid ${mode}">${items.map(productCard).join('')}</div>`
  : emptyRoleList('No hay productos publicados que coincidan con esta selección.');

function clientHome() {
  const pet = portalPets()[0];
  const upcoming = portalAppointments().filter((item) => item.date >= demo.today && item.status !== 'Cancelada');
  const next = upcoming.find((item) => item.patient === pet.id);
  return head('Hola, Camila','Todo lo que Luna necesita, en un solo lugar.',action('appointment-new','Solicitar cita','plus','primary')+link('mis-citas','Próximas atenciones'))
    + `<div class="client-bento"><article class="panel client-pet">${petPhoto(pet)}${body(`<h2>${pet.name}</h2><p>${pet.species} · ${pet.age}</p><p>${next ? 'Próxima atención el '+date(next.date)+' · '+next.time : 'Sin atenciones próximas'}</p>${action('patient|'+pet.id,'Ver perfil','chevron')}`)}</article>
      ${panel('Próximas citas',body(upcoming.slice(0,3).map(appointmentSummary).join('') || emptyRoleList('Por ahora no tienes citas próximas.')),link('mis-citas','Ver agenda'))}</div>
      <nav class="portal-shortcuts" aria-label="Accesos rápidos">${action('appointment-new','Solicitar cita','calendar')}${link(pharmacyPath,'Explorar farmacia')}${link(prescriptionsPath,'Ver indicaciones')}${link('mis-presupuestos','Ver presupuestos')}${link('ayuda','Contactar a la clínica')}</nav>
      <section class="pharmacy-banner"><div><h2>Tu farmacia veterinaria, ahora más transparente</h2><p>Consulta los productos de nuestra clínica, sus precios y disponibilidad.</p>${link(pharmacyPath,'Explorar catálogo')}</div><div class="banner-photo">${packshot('bottle','Envase veterinario ficticio')}</div></section>
      <section aria-labelledby="catalog-preview"><div class="client-section-heading"><h2 id="catalog-preview">Catálogo de la clínica</h2><div class="actions">${catalogPriceFilter()}${link(pharmacyPath,'Ver catálogo completo')}</div></div>${productGrid(publicItems().filter(matchesPriceFilter).slice(0,4))}</section>`;
}

layouts[pharmacyPath] = () => {
  const all = publicItems();
  const selection = filters();
  const items = all.filter((item) => matches(item.name) && matchesPriceFilter(item) &&
    (!selection.category || item.category === selection.category) &&
    (!selection.availability || publicAvailability(item) === selection.availability) &&
    (!selection.brand || item.catalog.brand === selection.brand) &&
    (!selection.dispensing || item.catalog.dispensing === selection.dispensing))
    .sort((a,b) => selection.sort === 'updated' ? b.catalog.updated.localeCompare(a.catalog.updated) || a.name.localeCompare(b.name,'es-CL') : a.name.localeCompare(b.name,'es-CL'));
  return head('Farmacia veterinaria','Información clara sobre nuestros productos, precios y disponibilidad.',link('ayuda','Contactar a la clínica'))
    + '<p class="notice">Catálogo ficticio. La clínica orienta cada consulta y revisa los productos sujetos a condiciones de dispensación.</p>'
    + `<div class="catalog-controls"><div class="catalog-primary-controls">${search('Buscar por nombre comercial')}${catalogPriceFilter()}</div><details class="catalog-filters" ${state.catalogFilters ? 'open' : ''}><summary>Filtros</summary><div class="actions">
    ${filter('category','Todas las categorías',catalogCategories)}${filter('availability','Toda disponibilidad',['Disponible','Disponibilidad limitada','Agotado'])}
    ${filter('brand','Todas las marcas',[...new Set(all.map((item) => item.catalog.brand))])}${filter('dispensing','Toda dispensación',dispensingOptions)}</div></details>
    <div class="catalog-sort"><span aria-live="polite">${items.length} ${items.length === 1 ? 'producto' : 'productos'}</span><label>Ordenar por <select data-filter="sort">${choose([['name','Nombre'],['updated','Última actualización']],selection.sort || 'name')}</select></label>${tabs('publicCatalog',['Cuadrícula','Lista'])}</div></div>`
    + productGrid(items,state.tab.publicCatalog === 'Lista' ? 'product-list' : '');
};
function publicProductDetail() {
  const item = publicItems().find((entry) => publicPath(entry.id) === route());
  if (!item) return head('Producto no disponible','Esta ficha ya no está disponible en el catálogo público.',link(pharmacyPath,'Volver al catálogo'));
  const catalog = item.catalog;
  return `<div class="client-section-heading">${link(pharmacyPath,'Volver al catálogo')}</div><article class="product-detail panel"><div class="product-gallery">${productArt(item)}<small>Imagen ilustrativa de la presentación</small></div>
    <div class="product-detail-copy"><p class="product-brand">${esc(catalog.brand)}</p><h1>${esc(item.name)}</h1><p>${esc(catalog.presentation)}</p>
      ${catalogPrice(item)}<div class="product-badges">${availabilityBadge(item)}${dispensingBadge(item)}</div>
      <p>${esc(catalog.description)}</p><p class="muted">Información revisada · Actualizado el ${date(catalog.updated)}</p>
      ${catalog.reference ? `<p><a class="text-link" href="${esc(catalog.reference)}" target="_blank" rel="noopener noreferrer">Consultar referencia oficial</a></p>` : ''}
      <div class="actions">${action('pharmacy-request|'+item.id,'Consultar a la clínica','file','primary')}${link('ayuda','Ver contacto')}</div>
    </div></article>`;
}

const portalDocuments = () => demo.prescriptions.filter((entry) => portalPets().some((pet) => pet.id === entry.patient));
layouts[prescriptionsPath] = () => head('Mis recetas e indicaciones','Documentos ficticios compartidos por tu equipo veterinario.')
  + `<div class="cards">${portalDocuments().map((entry) => panel(entry.title,body(`<p><strong>${patient(entry.patient).name}</strong> · ${demo.staff[entry.vet].name}</p><p>Emitido el ${date(entry.date)}</p><div class="actions">${action('pharmacy-document|'+entry.id,'Ver documento','file')}${link('ayuda','Consultar a la clínica')}</div>`),pill(entry.status,'good'))).join('')}</div>`;
layouts['mis-registros'] = () => head('Historial clínico autorizado','Consulta los registros ficticios asociados a tus mascotas.')
  + panel('Registros compartidos',body(portalPets().map((pet) => listRow('file',pet.name,date(pet.seen),icon('chevron'),`patient|${pet.id}|Historial clínico`)).join('')));
layouts['mis-controles'] = () => head('Vacunas y controles','Revisa las vacunas registradas y las próximas atenciones.')
  + panel('Mis mascotas',body(portalPets().map((pet) => listRow('medical',pet.name,'Próximo control · '+date(pet.next),icon('chevron'),`patient|${pet.id}|Vacunas`)).join('')),link('mis-citas','Ver citas'));
layouts['mis-notificaciones'] = () => head('Notificaciones','Revisa las novedades de tu portal.')
  + panel('Actividad reciente',body(portalAppointments().slice(-3).map(appointmentSummary).join('') || emptyRoleList('Aún no tienes novedades.')));
layouts.ayuda = () => head('Ayuda y contacto','Consulta con la clínica sobre citas, documentos y productos.')
  + panel('Canales de demostración',body(details([['Correo ficticio','clinica@example.test'],['Horario','Lunes a viernes · 09:00–18:00'],['Ubicación ficticia','Providencia, Santiago']])+ `<p class="contact-note">Para una consulta sobre un producto, abre su ficha y selecciona «Consultar a la clínica».</p>`),link(pharmacyPath,'Ver farmacia'));
layouts['mis-pagos'] = () => head('Mis pagos','Historial de pagos ficticios de tu cuenta.')
  + panel('Pagos registrados',body(portalSales().filter((entry) => entry.status === 'Pagado').map((entry) => listRow('card',entry.service,date(entry.date),clp(entry.total),`sale|${entry.id}`)).join('') || emptyRoleList('Aún no tienes pagos registrados.')));
const clientRequests = () => demo.pharmacyRequests.filter((entry) => entry.owner === portalOwner().id);
const requestCards = (items) => items.length ? `<div class="cards">${items.map((entry) => panel(entry.id,body(`<strong>${esc(entry.name)}</strong><p>${esc(entry.kind)} · ${date(entry.date)}</p>${entry.quote !== null ? `<p>Presupuesto simulado · ${clp(entry.quote)}</p>` : ''}${action('pharmacy-request-detail|'+entry.id,'Ver solicitud','chevron')}`),pill(entry.status,'info'))).join('')}</div>` : emptyRoleList('Todavía no hay solicitudes en esta sección.');
layouts['mis-solicitudes'] = () => head('Mis solicitudes','Sigue las consultas de disponibilidad e información.',link(pharmacyPath,'Abrir farmacia')) + requestCards(clientRequests());
layouts['mis-presupuestos'] = () => head('Mis presupuestos','Revisa los borradores de tus citas y las estimaciones de la clínica.')
  + `<section class="budget-section"><h2>Estimaciones de citas</h2>${appointmentBudgetCards()}</section>`
  + `<section class="budget-section"><h2>Consultas de farmacia</h2>${requestCards(clientRequests().filter((entry) => entry.quote !== null))}</section>`
  + panel('Presupuestos de servicios',body(portalSales().filter((entry) => entry.type === 'Presupuesto').map((entry) => listRow('file',entry.service,date(entry.date),clp(entry.total),`sale|${entry.id}`)).join('') || emptyRoleList('Aún no tienes presupuestos de servicios.')));
