import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  ArrowRight, Bell, CalendarDays, ChevronRight, Clock, CreditCard, FileText,
  LayoutDashboard, Menu, MessageCircle, PawPrint, Plus, Settings, ShoppingBag,
  Stethoscope, UserRound, Users, X,
} from 'lucide-react';
import { PetSpeciesField } from './SpeciesSelect';
import { ReferenceDashboard } from './ReferenceDashboard';
import { OTHER_SPECIES, speciesLabels } from './species-data';

const navigationIcons = {
  home: LayoutDashboard, calendar: CalendarDays, paw: PawPrint, medical: Stethoscope,
  file: FileText, bag: ShoppingBag, card: CreditCard, bell: Bell, settings: Settings,
  users: Users,
};

function Sidebar({ navigation, current, mobileOpen }) {
  return (
    <aside className="sidebar portal-sidebar" id="sidebar">
      <div className="tw:flex tw:items-center tw:justify-between">
        <a className="brand" href="#inicio" aria-label="VetManager, mi portal">
          <span className="brand-mark"><PawPrint aria-hidden="true" /></span>
          <span className="brand-name">VetManager</span>
        </a>
        {mobileOpen && (
          <button className="portal-icon portal-close" type="button" data-action="sidebar" aria-label="Cerrar navegación">
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <nav aria-label="Navegación principal">
        {navigation.map(([label, links]) => (
          <section className="nav-group" key={label}>
            <h2>{label}</h2>
            {links.map(([path, title, glyph]) => {
              const Icon = navigationIcons[glyph];
              return (
                <a className="nav-link" key={path} href={`#${path}`} title={title} aria-label={title}
                  aria-current={path === current ? 'page' : undefined}>
                  <Icon aria-hidden="true" />
                  <span className="nav-label">{title}</span>
                </a>
              );
            })}
          </section>
        ))}
      </nav>
      <div className="sidebar-footer">
        <a className="nav-link" href="#login" title="Acceso de demostración" aria-label="Acceso de demostración">
          <Users aria-hidden="true" /><span className="nav-label">Acceso de demostración</span>
        </a>
      </div>
    </aside>
  );
}

function Header({ title, expanded, read, initials, profileLabel }) {
  const notificationLabel = read ? 'Notificaciones' : 'Notificaciones sin leer';
  return (
    <header className="portal-topbar">
      <div className="tw:flex tw:items-center tw:gap-3">
        <button className="portal-icon" type="button" data-action="sidebar" aria-label="Alternar navegación"
          aria-controls="sidebar" aria-expanded={expanded}>
          <Menu aria-hidden="true" />
        </button>
        <span className="portal-breadcrumb">{title}</span>
      </div>
      <div className="tw:flex tw:items-center tw:gap-1">
        <span className="portal-demo">Datos ficticios</span>
        <a className="portal-icon" href="#ayuda" aria-label="Contactar a la clínica" title="Contactar a la clínica">
          <MessageCircle aria-hidden="true" />
        </a>
        <span className={`notification-trigger ${read ? '' : 'unread'}`}>
          <button className="portal-icon" type="button" data-action="notifications" aria-label={notificationLabel} title={notificationLabel}>
            <Bell aria-hidden="true" />
          </button>
        </span>
        <button className="portal-icon portal-profile" type="button" data-action="roles"
          aria-label={profileLabel} title={profileLabel}>{initials}</button>
      </div>
    </header>
  );
}

const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
function shortDate(iso) {
  const [, month, day] = iso.split('-');
  return `${Number(day)} ${monthNames[Number(month) - 1]}`;
}

function PetPhoto({ pet, avatar = false }) {
  const [failed, setFailed] = useState(false);
  const className = avatar ? 'portal-pet-avatar' : 'portal-pet-photo';
  return pet.photo && !failed
    ? <img className={className} src={pet.photo} alt={avatar ? '' : `Foto de ${pet.name}`} onError={() => setFailed(true)} />
    : <span className={`${className} portal-pet-fallback`} aria-hidden="true"><PawPrint /></span>;
}

function AddPetButton({ primary = false }) {
  return (
    <button className={`btn portal-add-pet ${primary ? 'primary' : 'portal-secondary'}`} type="button" data-action="pet-new">
      <Plus aria-hidden="true" /> Añadir mascota
    </button>
  );
}

function PetSwitcher({ pets, selectedPetId }) {
  const options = useRef(null);
  useEffect(() => {
    const list = options.current;
    if (list.scrollWidth <= list.clientWidth) return;
    const selected = list.querySelector('[aria-pressed="true"]');
    selected?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedPetId]);

  return (
    <div className="portal-pet-switcher">
      <ul className="portal-pet-options" aria-label="Seleccionar mascota" ref={options}>
        {pets.map((pet) => (
          <li key={pet.id}>
            <button type="button" className="portal-pet-option" aria-pressed={pet.id === selectedPetId}
              data-action={`pet-select|${pet.id}`} title={pet.name}>
              <PetPhoto pet={pet} avatar />
              <span className="portal-pet-option-name">{pet.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <AddPetButton />
    </div>
  );
}

function PetCard({ pet, next }) {
  return (
    <section className="portal-card portal-pet tw:hover:shadow-lg" aria-labelledby="portal-pet-title">
      {pet && <PetPhoto key={pet.photo} pet={pet} />}
      <div className="portal-pet-copy">
        <h2 id="portal-pet-title">Mi mascota</h2>
        {pet ? (
          <div className="portal-pet-details">
            <div>
              <h3>{pet.name}</h3>
              <p>{[pet.species, pet.breed, pet.age].filter(Boolean).join(' · ')}</p>
              <p>{next ? <>Próxima cita: <time dateTime={`${next.date}T${next.time}`}>{shortDate(next.date)} · {next.time}</time></> : 'Sin citas próximas'}</p>
            </div>
            <button className="btn portal-secondary" type="button" data-action={`patient|${pet.id}`}>
              Ver perfil <ChevronRight aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="portal-pet-empty">
            <p>Añade tu primera mascota para consultar su perfil y solicitar citas.</p>
            <AddPetButton primary />
          </div>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ status }) {
  const tone = { Confirmada: 'good', Pendiente: 'warn' }[status] || 'info';
  return <span className={`pill ${tone}`}>{status}</span>;
}

function AppointmentCard({ appointments, pet }) {
  return (
    <section className="portal-card portal-appointments" aria-labelledby="portal-appointments-title">
      <header className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
        <h2 id="portal-appointments-title">Próximas citas</h2>
        <a className="portal-text-link" href="#mis-citas">Ver agenda <ArrowRight aria-hidden="true" /></a>
      </header>
      {appointments.length ? (
        <ul className="portal-appointment-list">
          {appointments.map((item) => (
            <li key={item.id}>
              <button className="portal-appointment" type="button" data-action={`appointment|${item.id}`}>
                <time dateTime={`${item.date}T${item.time}`}>
                  <strong>{shortDate(item.date)}</strong>
                  <span><Clock aria-hidden="true" />{item.time}</span>
                </time>
                <span className="portal-appointment-copy">
                  <strong>{item.petName} <span aria-hidden="true">·</span> {item.service}</strong>
                  <span>{item.vetName}</span>
                </span>
                <StatusBadge status={item.status} />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="portal-empty">{pet ? `${pet.name} aún no tiene citas próximas.` : 'Las citas aparecerán aquí cuando añadas una mascota y solicites una hora.'}</p>}
    </section>
  );
}

function PharmacyBanner({ pharmacyPath }) {
  return (
    <section className="portal-pharmacy" aria-labelledby="portal-pharmacy-title">
      <div className="portal-pharmacy-copy">
        <h2 id="portal-pharmacy-title">Tu farmacia veterinaria</h2>
        <p>Consulta productos, precios y disponibilidad en nuestra clínica.</p>
        <a className="btn portal-pharmacy-link" href={`#${pharmacyPath}`}>Explorar farmacia <ArrowRight aria-hidden="true" /></a>
      </div>
      <div className="portal-pharmacy-art" aria-hidden="true" />
    </section>
  );
}

function Dashboard({ firstName, pets, selectedPetId, appointments, pharmacyPath, catalogHtml }) {
  const pet = pets.find(({ id }) => id === selectedPetId);
  const upcoming = appointments.filter((item) => item.patient === selectedPetId);
  return (
    <>
      <header className="portal-welcome tw:flex tw:flex-col tw:gap-4 tw:sm:flex-row tw:sm:items-start tw:sm:justify-between">
        <div>
          <h1>Hola, {firstName}</h1>
          <p>Consulta las próximas citas y el perfil de {pet?.name || 'tus mascotas'}.</p>
        </div>
        {pet && <button className="btn primary portal-request" type="button" data-action="appointment-new">
          <Plus aria-hidden="true" /> Solicitar cita
        </button>}
      </header>
      {pet && <PetSwitcher pets={pets} selectedPetId={selectedPetId} />}
      <p className="portal-visually-hidden" role="status">
        {pet ? `${pet.name} seleccionada como mascota activa. Citas próximas: ${upcoming.length}.` : 'Aún no tienes mascotas registradas.'}
      </p>
      <div className="portal-summary portal-pet-context tw:grid tw:gap-4" key={selectedPetId || 'empty'}>
        <PetCard pet={pet} next={upcoming[0]} />
        <AppointmentCard appointments={upcoming.slice(0, 3)} pet={pet} />
      </div>
      <PharmacyBanner pharmacyPath={pharmacyPath} />
      <div dangerouslySetInnerHTML={{ __html: catalogHtml }} />
    </>
  );
}

function ClientPortal({ current, title, navigation, collapsed, mobileOpen, smallScreen, read, initials, profileLabel, dashboard, pageHtml }) {
  return (
    <div className={`shell portal-shell ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {mobileOpen && <button className="sidebar-shade" data-action="sidebar" type="button" tabIndex={-1} aria-label="Cerrar navegación" />}
      <Sidebar navigation={navigation} current={current} mobileOpen={mobileOpen} />
      <div inert={mobileOpen || undefined}>
        <Header title={title} expanded={smallScreen ? mobileOpen : !collapsed} read={read} initials={initials} profileLabel={profileLabel} />
        <main className="main client-main" id="main" tabIndex={-1}>
          {dashboard ? <Dashboard {...dashboard} /> : <div key={location.hash} dangerouslySetInnerHTML={{ __html: pageHtml }} />}
        </main>
      </div>
    </div>
  );
}

let root;
let speciesRoot;
window.vetSpeciesField = {
  mount(container) {
    speciesRoot = createRoot(container);
    flushSync(() => speciesRoot.render(<PetSpeciesField form={container.closest('form')} />));
  },
  unmount() {
    speciesRoot?.unmount();
    speciesRoot = undefined;
  },
  resolve(value, custom) {
    if (!speciesLabels.has(value)) return '';
    if (value === OTHER_SPECIES) return custom;
    if (value === 'Canina' || value === 'Felina') return value;
    return speciesLabels.get(value);
  },
};

window.vetClientPortal = {
  renderReference(container, onNavigate) {
    root ??= createRoot(container);
    flushSync(() => root.render(<ReferenceDashboard onNavigate={onNavigate} />));
  },
  render(container, props) {
    root ??= createRoot(container);
    flushSync(() => root.render(<ClientPortal {...props} />));
  },
  unmount() {
    root?.unmount();
    root = undefined;
  },
};
