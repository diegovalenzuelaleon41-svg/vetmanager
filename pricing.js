const servicePricing = {
  Consulta:{label:'Consulta general',base:30000,extra:8000},
  Control:{label:'Control',base:18000,extra:5000},
  Vacuna:{label:'Vacuna',base:15000,weight:true,extra:5000}
};
const priceTiers = [{max:10,adjustment:0},{max:20,adjustment:3000},{max:Infinity,adjustment:6000}];
const weightPrice = (base,pet) => {
  const weight = pet?.weightKg;
  if (!Number.isFinite(weight) || weight <= 0) return null;
  return base+priceTiers.find((tier) => weight <= tier.max).adjustment;
};
const priceRange = (min,max) => min === max ? clp(min) : `${clp(min)} a ${clp(max)}`;
const priceBadge = (kind) => kind === 'fixed' ? pill('Precio fijo','good') : kind === 'weight' ? pill('Sujeto a peso','warn') : pill('Precio variable','info');
const priceHelp = (message) => `<details class="price-help"><summary>Cómo se calcula</summary><p>${esc(message)}</p></details>`;
const tierHelp = (base) => `Tramos de precio de demostración: hasta 10 kg, ${clp(base)}. Más de 10 y hasta 20 kg, ${clp(base+3000)}. Más de 20 kg, ${clp(base+6000)}.`;
const serviceOptions = () => services.map((key) => {
  const plan = servicePricing[key];
  return [key,`${plan.label} · ${plan.weight ? 'Desde ' : ''}${clp(plan.base)}`];
});
function estimateAppointment(service,pet) {
  const plan = servicePricing[service];
  const personalized = plan.weight ? weightPrice(plan.base,pet) : null;
  const min = personalized ?? plan.base;
  const max = plan.weight && personalized === null ? plan.base+6000 : min;
  return {service:plan.label,kind:plan.weight ? 'weight' : 'fixed',base:plan.base,min,max,extra:plan.extra,pet:pet.name,weight:personalized === null ? null : pet.weightKg};
}
const estimateBreakdown = (estimate) => `<div class="estimate-breakdown">
  <div><span>${esc(estimate.service)} ${estimate.weight ? `<small>Estimación para ${esc(estimate.pet)} · ${num(estimate.weight)} kg</small>` : ''}</span><strong>${priceRange(estimate.min,estimate.max)}</strong></div>
  <div><span>Posibles cargos adicionales <small>Procedimientos opcionales, previa confirmación</small></span><strong>${priceRange(0,estimate.extra)}</strong></div>
  <div class="estimate-total"><span>Total estimado</span><strong>${priceRange(estimate.min,estimate.max+estimate.extra)}</strong></div>
</div>`;
const appointmentEstimate = (estimate) => `<section class="estimate-panel" aria-label="Resumen de costos estimados"><div class="estimate-heading"><h3>Resumen de costos estimados</h3>${priceBadge(estimate.kind)}</div>${estimateBreakdown(estimate)}
  ${estimate.kind === 'weight' ? priceHelp(tierHelp(estimate.base)+' La clínica confirma el peso y el importe final.') : ''}
  <small>Precios ficticios en CLP. La clínica confirma los cargos adicionales antes de aplicarlos.</small></section>`;

const catalogPriceKind = (item) => item.catalog.priceKind || 'fixed';
const matchesPriceFilter = (item) => !filters().priceKind || catalogPriceKind(item) === filters().priceKind;
const catalogPriceFilter = () => filter('priceKind','Todos los precios',[
  ['fixed','Solo precios fijos'],['weight','Precios calculados por peso'],['source','Precios según disponibilidad del proveedor']
]);
function catalogPrice(item) {
  const kind = catalogPriceKind(item);
  const pet = portalPets()[0];
  const amount = kind === 'weight' ? weightPrice(item.sale,pet) : null;
  const label = kind === 'source' ? priceRange(item.sale,item.sale+(item.catalog.sourceAdjustment || 0)) : amount === null && kind === 'weight' ? 'Desde '+clp(item.sale) : clp(amount ?? item.sale);
  return `<div class="catalog-price">${priceBadge(kind)}<strong class="public-price">${label}</strong>
    ${amount !== null ? `<small>Precio para ${esc(pet.name)} · ${num(pet.weightKg)} kg. La clínica confirma el importe final.</small>` : ''}
    ${kind === 'weight' ? priceHelp(tierHelp(item.sale)+' Este cálculo se refiere al precio de la presentación.') : ''}
    ${kind === 'source' ? priceHelp('La clínica confirma el precio según el origen del abastecimiento y la disponibilidad de esta presentación.') : ''}</div>`;
}
function appointmentBudgetCards() {
  const appointments = portalAppointments().filter((item) => item.estimate);
  return appointments.length ? `<div class="cards">${appointments.map((item) => panel(
    esc(item.estimate.service)+' · '+esc(item.estimate.pet),
    body(`<p>${date(item.date)} · ${item.time} · ${esc(item.estimate.professional)}</p>${estimateBreakdown(item.estimate)}
    <small>Estimación de la cita. La clínica confirma el importe final.</small>${action('appointment|'+item.id,'Ver cita','calendar')}`),
    pill(item.status === 'Cancelada' ? 'Cancelado' : 'Borrador',item.status === 'Cancelada' ? 'bad' : 'info')
  )).join('')}</div>` : emptyRoleList('Tus solicitudes de cita aparecerán aquí como borradores.');
}
