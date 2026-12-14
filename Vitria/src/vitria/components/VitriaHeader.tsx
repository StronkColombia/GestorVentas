import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface VitriaHeaderProps {
  onOpenRegister: () => void;
  onOpenLogin: () => void;
}

const NAV_LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#funcionalidades', label: 'Funcionalidades' },
  { href: '#soluciones', label: 'Soluciones' },
  { href: '#inteligencia-artificial', label: 'Inteligencia artificial' },
  { href: '#precios', label: 'Planes y precios' },
  { href: '#proximamente', label: 'Próximamente' },
];

export function VitriaHeader({ onOpenRegister, onOpenLogin }: VitriaHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#172B35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zona 1: Marca en una sola línea */}
        <a
          href="#inicio"
          className="font-display text-lg font-bold tracking-tight text-[#172B35] whitespace-nowrap shrink-0"
        >
          Vitria <span className="font-medium text-[#005B52]">by Falcrosoft</span>
        </a>

        {/* Zona 2: Enlaces tipográficos limpios en una línea */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] xl:text-sm font-medium text-[#172B35]/75"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#005B52] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#0D9488]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zona 3: Acceso e inicio de prueba */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-[13px] xl:text-sm font-medium text-[#172B35] hover:text-[#005B52] transition-colors whitespace-nowrap shrink-0"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={onOpenRegister}
            className="min-h-[40px] px-4 py-2 text-[13px] xl:text-sm font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Comenzar gratis
          </button>
        </div>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#172B35] hover:bg-[#F5F7F9]"
          aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Menú desplegable móvil */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#172B35]/10 px-4 py-4 space-y-2">
          <nav aria-label="Navegación móvil" className="space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#172B35] hover:bg-[#F5F7F9] hover:text-[#005B52] rounded-lg"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#172B35]/10 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLogin();
              }}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#172B35] bg-[#F5F7F9] hover:bg-[#E6F5F2] rounded-lg"
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRegister();
              }}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg"
            >
              Comenzar gratis
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
