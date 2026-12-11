import React, { useRef, useState } from 'react';
import {
  CalendarDays, ClipboardList, CreditCard, House, Hospital, Menu, PawPrint,
  Pill, ShieldCheck, ShoppingCart, Wallet, X,
} from 'lucide-react';

const navigation = [
  ['Mi cuenta', [
    ['inicio', 'Portal', House],
    ['mis-mascotas', 'Mis Mascotas', PawPrint],
    ['mis-citas', 'Citas', CalendarDays],
  ]],
  ['Salud', [
    ['/cliente/farmacia', 'Farmacia', Hospital],
    ['/cliente/recetas', 'Recetas', Pill],
    ['mis-registros', 'Historial Clínico', ClipboardList],
    ['mis-controles', 'Vacunas y Controles', ShieldCheck],
  ]],
  ['Gestión comercial', [
    ['mis-presupuestos', 'Presupuestos', Wallet],
    ['mis-solicitudes', 'Solicitudes', ShoppingCart],
    ['mis-pagos', 'Pagos', CreditCard],
  ]],
];

function Sidebar({ onNavigate }) {
  return (
    <>
      <a className="reference-brand tw:flex tw:items-center tw:gap-2" href="#vista-portal"><PawPrint aria-hidden="true" />VetManager</a>
      <nav className="reference-nav" aria-label="Navegación del portal veterinario">
        {navigation.map(([category, links]) => (
          <section key={category}>
            <h2 className="reference-nav-title tw:uppercase tw:tracking-wider">{category}</h2>
            {links.map(([path, label, Icon]) => (
              <a className="reference-nav-link tw:flex tw:items-center tw:gap-3 tw:rounded-xl tw:transition-colors"
                key={path} href={`?rol=cliente#${path}`}
                aria-current={path === 'mis-mascotas' ? 'page' : undefined}
                data-preview-hover={path === '/cliente/recetas' || undefined}
                onClick={(event) => {
                  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  onNavigate(path);
                }}>
                <Icon aria-hidden="true" strokeWidth={1.6} />
                <span>{label}</span>
              </a>
            ))}
          </section>
        ))}
      </nav>
    </>
  );
}

function Header({ menuRef, menuOpen, onOpen }) {
  return (
    <header className="reference-header tw:flex tw:items-center tw:gap-3">
      <button className="reference-menu-button" type="button" aria-label="Abrir menú"
        aria-expanded={menuOpen} aria-controls="reference-menu" onClick={onOpen} ref={menuRef}>
        <Menu aria-hidden="true" />
      </button>
      <h1 className="tw:flex tw:items-center tw:gap-2"><PawPrint aria-hidden="true" />Portal veterinario</h1>
    </header>
  );
}

function RecentPetsCard() {
  return (
    <section className="reference-card tw:rounded-xl tw:bg-white tw:shadow-sm" aria-label="Mascotas recientes">
      <p><strong>Mascotas Recientes:</strong> Kira (Golden Retriever), Luna (Labrador)</p>
    </section>
  );
}

function SkeletonAppointments() {
  return (
    <section className="reference-card reference-appointments tw:rounded-xl tw:bg-white tw:shadow-sm"
      aria-labelledby="reference-appointments-title" aria-busy="true">
      <h2 id="reference-appointments-title">Próximas citas</h2>
      {/* El pulso de Tailwind se activa con movimiento normal. Las barras son decorativas y el estado se anuncia con aria-busy. */}
      <div className="reference-skeleton tw:grid tw:grid-cols-2 tw:gap-4 tw:sm:grid-cols-4 tw:motion-safe:animate-pulse" aria-hidden="true">
        {['wide', 'standard', 'standard', 'short'].map((size, index) => (
          <span className="tw:rounded-full" data-size={size} key={index} />
        ))}
      </div>
    </section>
  );
}

export function ReferenceDashboard({ onNavigate }) {
  const dialogRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = (path) => {
    dialogRef.current?.close();
    onNavigate(path);
  };

  return (
    <div className="reference-stage">
      {/* La foto desenfocada continúa detrás del marco. Las superficies blancas translúcidas,
          el filtro de fondo y la sombra exterior dan profundidad a la ventana. */}
      <div className="reference-window tw:grid tw:rounded-3xl tw:shadow-2xl">
        <aside className="reference-sidebar"><Sidebar onNavigate={navigate} /></aside>
        <div className="reference-content">
          <Header menuRef={menuRef} menuOpen={menuOpen} onOpen={() => {
            dialogRef.current.showModal();
            setMenuOpen(true);
          }} />
          <main id="main" className="reference-main" tabIndex={-1}>
            <div className="reference-summary tw:grid">
              <RecentPetsCard />
              <SkeletonAppointments />
            </div>
            <div className="reference-photo-space" aria-hidden="true" />
          </main>
        </div>
      </div>
      <dialog ref={dialogRef} id="reference-menu" className="reference-drawer" aria-label="Menú del portal"
        onClose={() => { setMenuOpen(false); menuRef.current?.focus(); }}
        onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close(); }}>
        <div className="reference-drawer-content">
          <button className="reference-menu-button reference-close" type="button" aria-label="Cerrar menú"
            onClick={() => dialogRef.current.close()}><X aria-hidden="true" /></button>
          <Sidebar onNavigate={navigate} />
        </div>
      </dialog>
    </div>
  );
}
