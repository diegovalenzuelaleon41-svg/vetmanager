const app = document.querySelector('#app');
const overlay = document.querySelector('#overlay');
const icons = {
  home:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  paw:'<ellipse cx="7" cy="8" rx="2" ry="3"/><ellipse cx="17" cy="8" rx="2" ry="3"/><circle cx="3" cy="13" r="1.5"/><circle cx="21" cy="13" r="1.5"/><path d="M5 19c0-3 4-6 7-6s7 3 7 6c0 2-3 2-7 1-4 1-7 1-7-1Z"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-3-12a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8m-8 4h8"/>',
  box:'<path d="m12 3 9 5v8l-9 5-9-5V8Zm0 9 9-4M3 8l9 4v9M7.5 5.5l9 5"/>',
  truck:'<path d="M1 5h14v12H1zm14 4h4l4 4v4h-8"/><circle cx="5.5" cy="18" r="2.5" fill="var(--icon-bg, white)"/><circle cx="18.5" cy="18" r="2.5" fill="var(--icon-bg, white)"/>',
  arrows:'<path d="M7 21V3m-4 4 4-4 4 4m6-4v18m-4-4 4 4 4-4"/>',
  bag:'<path d="M6 7h12l3 14H3Zm3 2V6a3 3 0 0 1 6 0v3"/>',
  medical:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 5V3h8v2m-4 4v8m-4-4h8"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
  chart:'<path d="M3 3v18h18m-13-5v-4m5 4V8m5 8V5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/><circle cx="12" cy="12" r="7"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', close:'<path d="m18 6-12 12M6 6l12 12"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  alert:'<path d="M10.3 4.5 2.6 18a1.5 1.5 0 0 0 1.3 2.2h16.2a1.5 1.5 0 0 0 1.3-2.2L13.7 4.5a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  check:'<path d="m5 12 4 4L19 6"/>'
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.file}</svg>`;
const nav = [
  ['General',[['inicio','Panel general','home'],['calendario','Calendario','calendar']]],
  ['Gestión clínica',[['pacientes','Pacientes','paw'],['clientes','Clientes','users'],['fichas','Fichas clínicas','file']]],
  ['Operaciones',[['inventario','Inventario','box'],['proveedores','Proveedores','truck'],['precios','Actualización de precios','arrows'],['ordenes','Órdenes de compra','bag']]],
  ['Gestión comercial',[['farmacia','Farmacia','medical'],['ventas','Ventas y pagos','card'],['finanzas','Finanzas y reportes','chart']]],
  ['Sistema',[['personal','Personal','users'],['configuracion','Configuración','settings']]]
];
const roles = ['Administrador','Veterinario','Recepcionista','Cliente','Proveedor'];
const demoSessionKey = 'vetmanager-demo-role';
let savedRole;
try { savedRole = sessionStorage.getItem(demoSessionKey); } catch { /* El acceso también funciona en memoria. */ }
const activeAccount = restoreLocalAccount();
useLocalPortalOwner(activeAccount);
const signedIn = Boolean(activeAccount) || roles.includes(savedRole);
const initialRole = activeAccount || new URLSearchParams(location.search).get('rol') === 'cliente' ? 'Cliente' : roles.includes(savedRole) ? savedRole : 'Cliente';
const state = {role:initialRole, account:activeAccount, signedIn, entryDestination:'inicio', collapsed:false, mobile:false, filters:{}, tab:{}, date:demo.today, read:false, portalPetId:null};
const mobileNavigation = matchMedia('(max-width: 760px)');
const layouts = {};
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const date = (iso) => iso ? iso.split('-').reverse().join('/') : 'Sin fecha';
const clp = (value) => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'}).format(value);
const num = (value) => new Intl.NumberFormat('es-CL',{maximumFractionDigits:1}).format(value);
const get = (collection,id) => demo[collection].find((item) => item.id === id);
const product = (id) => get('products',id);
const provider = (id) => get('providers',id).name;
const patient = (id) => get('patients',id);
const owner = (id) => get('clients',id) || localPortalOwners.get(id);
const route = () => location.hash.slice(1) || 'inicio';
const action = (key,label,glyph='',style='') => `<button type="button" class="btn ${style}" data-action="${key}">${glyph ? icon(glyph) : ''}${label}</button>`;
const iconButton = (key,label,glyph) => `<button type="button" class="icon-btn quiet" title="${label}" aria-label="${label}" data-action="${key}">${icon(glyph)}</button>`;
const link = (path,label) => `<a class="btn" href="#${path}">${label}${icon('chevron')}</a>`;
const tile = (glyph) => `<span class="tile-icon">${icon(glyph)}</span>`;
const pill = (label,tone='') => `<span class="pill ${tone}">${esc(label)}</span>`;
const head = (title,desc,buttons='',leading='') => `<header class="hero"><div>${leading}<h1>${title}</h1><p>${desc}</p></div><div class="actions">${buttons}</div></header>`;
const panel = (title,body,extra='',klass='') => `<section class="panel ${klass}"><header class="panel-head"><h2>${title}</h2>${extra}</header>${body}</section>`;
const body = (html) => `<div class="panel-body">${html}</div>`;
const metric = (glyph,label,value,note) => `<article class="metric"><div class="row"><span>${label}</span>${tile(glyph)}</div><strong>${value}</strong><small>${note}</small></article>`;
const metrics = (...items) => `<div class="metrics">${items.join('')}</div>`;
const table = (headers,rows) => `<div class="table-wrap" tabindex="0"><table><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${headers.length}" class="empty">No hay registros para esta selección.</td></tr>`}</tbody></table></div>`;
const details = (entries) => `<dl class="details">${entries.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const listRow = (glyph,title,subtitle,end='',target='') => {
  const html = `${tile(glyph)}<div><strong>${title}</strong><small>${subtitle}</small></div>${end}`;
  if (target.startsWith('#')) return `<a class="list-row" href="${target}">${html}</a>`;
  return target ? `<button type="button" class="list-row" data-action="${target}">${html}</button>` : `<div class="list-row">${html}</div>`;
};
const choose = (options,selected) => options.map((option) => {
  const [value,label] = Array.isArray(option) ? option : [option,option];
  return `<option value="${esc(value)}" ${String(value) === String(selected) ? 'selected' : ''}>${esc(label)}</option>`;
}).join('');
const filters = () => state.filters[route()] ||= {};
const filter = (key,label,options) => `<select aria-label="${label}" data-filter="${key}">${choose([['',label],...options],filters()[key] || '')}</select>`;
const search = (label) => `<label class="search">${icon('search')}<input aria-label="${label}" placeholder="${label}" data-filter="q" value="${esc(filters().q)}"></label>`;
const matches = (...values) => {
  const normalize = (value) => String(value).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  return normalize(values.join(' ')).includes(normalize(filters().q || '').trim());
};
const tabs = (key,labels) => `<div class="tabs" role="group" aria-label="Vistas">${labels.map((label) => `<button type="button" class="tab" aria-pressed="${(state.tab[key] || labels[0]) === label}" data-action="tab|${key}|${label}">${label}</button>`).join('')}</div>`;
const status = (value) => pill(value, ['Pendiente','En tránsito','Stock crítico','Lista por revisar'].includes(value) ? 'warn' : ['Agotado','Rechazado','Cancelada','Anulado'].includes(value) ? 'bad' : ['Confirmada','Aprobado','Recibida','Pagado','Disponible','Lista revisada'].includes(value) ? 'good' : 'info');
const stock = (item) => item.stock === 0 ? 'Agotado' : item.stock <= item.min ? 'Stock crítico' : 'Disponible';
const lowStock = () => demo.products.filter((item) => item.stock <= item.min);
const pendingPrices = () => demo.changes.filter((item) => item.status === 'Pendiente');
const openOrders = () => demo.orders.filter((item) => item.status !== 'Recibida');
const dayAgenda = () => demo.appointments.filter((item) => item.date === demo.today && item.status !== 'Cancelada').sort((a,b) => a.time.localeCompare(b.time));
const chart = () => `<div class="chart" aria-label="Ingresos simulados de julio a diciembre">${demo.revenue.map((value,i) => `<div class="bar" style="height:${Math.round(value/Math.max(...demo.revenue)*100)}%" title="${clp(value)}" aria-label="${clp(value)}">${['Jul','Ago','Sep','Oct','Nov','Dic'][i]}</div>`).join('')}</div>`;
const agendaRow = (item) => listRow('calendar',`${item.time} · ${esc(patient(item.patient).name)}`,`${item.service} · ${demo.staff[item.vet].name}`,status(item.status),`appointment|${item.id}`);

const priorityQueue = () => {
  const entries = [
    ['inventario','Existencias por verificar',lowStock().length,'Productos con stock crítico o agotados','box'],
    ['precios','Costos por revisar',pendingPrices().length,'Cambios de proveedor pendientes','arrows'],
    ['ordenes','Órdenes por recibir',openOrders().length,'Compras pendientes o en tránsito','truck']
  ];
  return `<section class="priority-queue" aria-labelledby="priority-title"><h2 id="priority-title">Acciones prioritarias</h2><div class="priority-items">${entries.map(([path,label,count,note,glyph]) => `<a class="priority-item" href="#${path}">${tile(glyph)}<div><strong>${label}</strong><small>${note}</small></div><span class="priority-count">${count}</span>${icon('chevron')}</a>`).join('')}</div></section>`;
};

layouts.inicio = () => head('Panel general','Revisa qué necesita atención hoy en la clínica.',action('appointment-new','Nueva cita','plus','primary'),`<span class="date">Jueves, ${date(demo.today)}</span>`)
  + priorityQueue() + operationalOverview() + metrics(
    metric('calendar','Citas del día',dayAgenda().length,'Agenda de la clínica'),
    metric('paw','Pacientes activos',demo.patients.length,'Registro de demostración'),
    metric('box','Bajo stock',lowStock().length,'Incluye productos agotados'),
    metric('arrows','Cambios de precio',pendingPrices().length,'Pendientes de revisión'),
    metric('bag','Órdenes abiertas',openOrders().length,'Pendientes o en tránsito'),
    metric('chart','Ingresos del mes',clp(demo.revenue.at(-1)),'Diciembre · Simulado')
  ) + `<div class="grid dashboard-grid">${panel('Agenda de hoy',body(dayAgenda().map(agendaRow).join('') || '<p class="empty">Sin citas para hoy.</p>'),link('calendario','Calendario'))}
  ${panel('Actividad de proveedores',body(demo.providers.map((item) => listRow('truck',item.name,`${date(item.updated)} · ${item.status}`,icon('chevron'),`provider|${item.id}`)).join('')),link('proveedores','Ver centro'))}</div>`
  + panel('Próximos a agotarse',body(lowStock().map((item) => listRow('box',esc(item.name),`${esc(item.sku)} · Mínimo ${item.min}`,pill(`${item.stock} un.`,item.stock ? 'warn' : 'bad'),`product|${item.id}`)).join('') || '<p class="empty">Stock por encima del mínimo.</p>'),link('inventario','Inventario'),'dashboard-section')
  + `<div class="grid">${panel('Cambios de precios recientes',body(demo.changes.slice(0,3).map((item) => listRow('arrows',esc(product(item.product).name),provider(item.provider),priceDelta(item),'#precios')).join('')))}${panel('Ingresos simulados',body(chart()),link('finanzas','Reportes'))}</div>`
  + panel('Acciones rápidas',body(`<div class="actions">${action('order-new','Crear orden','plus')}${action('price-import','Importar lista','upload')}${action('reconcile','Conciliar stock','box')}</div>`));

function render() {
  const current = route();
  if (current === 'vista-portal') {
    window.vetClientPortal.renderReference(app, (destination) => {
      if (state.signedIn) openRole('Cliente',destination);
      else {
        state.role = 'Cliente';
        location.hash = destination;
      }
    });
    return;
  }
  const accessPage = ['login','registro','recuperar'].includes(current);
  if (accessPage || !state.signedIn) {
    if (!accessPage) state.entryDestination = current;
    window.vetClientPortal.unmount();
    app.innerHTML = auth(accessPage ? current : 'login');
    return;
  }
  const navigation = roleNavigation();
  const pages = navigation.flatMap((group) => group[1]);
  const pharmacyDetail = state.role === 'Cliente' && current.startsWith('/cliente/farmacia/producto/');
  const item = pages.find(([path]) => path === (pharmacyDetail ? '/cliente/farmacia' : current)) || pages[0];
  if (state.role === 'Cliente') {
    const account = portalOwner();
    window.vetClientPortal.render(app, {
      current: item[0],
      title: item[1],
      navigation,
      read: state.read,
      collapsed: state.collapsed,
      mobileOpen: mobileNavigation.matches && state.mobile,
      smallScreen: mobileNavigation.matches,
      initials: account.name.split(/\s+/).slice(0, 2).map((name) => name[0]).join(''),
      profileLabel: state.account ? 'Mi cuenta' : 'Cambiar rol de demostración',
      dashboard: item[0] === 'inicio' ? clientDashboardData() : null,
      pageHtml: item[0] === 'inicio' ? '' : (pharmacyDetail ? publicProductDetail : layouts[item[0]])(),
    });
    return;
  }
  window.vetClientPortal.unmount();
  const counts = state.role === 'Administrador' ? {inventario:lowStock().length,precios:pendingPrices().length} : {};
  const dashboard = item[0] === 'inicio' && dashboards[state.role];
  app.innerHTML = `<div class="shell ${state.collapsed ? 'collapsed' : ''} ${state.mobile ? 'mobile-open' : ''}">
    ${state.mobile ? '<button class="sidebar-shade" data-action="sidebar" type="button" tabindex="-1" aria-label="Cerrar navegación"></button>' : ''}
    <aside class="sidebar" id="sidebar"><a class="brand" href="#inicio"><span class="brand-mark">${icon('paw')}</span><span class="brand-name">VetManager</span></a>
    <nav aria-label="Navegación principal">${navigation.map(([label,entries]) => `<section class="nav-group"><h2>${label}</h2>${entries.map(([path,title,glyph]) => `<a class="nav-link" href="#${path}" title="${title}" aria-label="${title}" ${path === item[0] ? 'aria-current="page"' : ''}>${icon(glyph)}<span class="nav-label">${title}</span>${counts[path] ? `<span class="count">${counts[path]}</span>` : ''}</a>`).join('')}</section>`).join('')}</nav>
    <div class="sidebar-footer"><a class="nav-link" href="#login" title="Acceso de demostración" aria-label="Acceso de demostración">${icon('users')}<span class="nav-label">Acceso de demostración</span></a></div></aside>
    <div><header class="topbar"><div><button class="icon-btn quiet" data-action="sidebar" type="button" aria-label="Alternar navegación" aria-controls="sidebar" aria-expanded="${mobileNavigation.matches ? state.mobile : !state.collapsed}">${icon('menu')}</button><span class="breadcrumb">${item[1]}</span></div><div>${pill('Datos ficticios','good')}<span class="notification-trigger ${state.read ? '' : 'unread'}">${iconButton('notifications',state.read ? 'Notificaciones' : 'Notificaciones sin leer','bell')}</span><button class="btn quiet" data-action="roles" type="button" aria-label="Cambiar rol de demostración">VM <span class="role-text">${state.role}</span></button></div></header>
    <main class="main" id="main">${(dashboard || layouts[item[0]])()}</main></div></div>`;
}
