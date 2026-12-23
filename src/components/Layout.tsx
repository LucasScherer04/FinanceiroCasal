import { Link, NavLink, Outlet } from 'react-router'

const tabs = [
  { to: '/', label: 'Início', icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { to: '/historico', label: 'Histórico', icon: 'M12 8v4l3 2M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5' },
  { to: '/ajustes', label: 'Ajustes', icon: 'M3 7h10M19 7h2M3 17h2M11 17h10M13 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0' },
]

export function Layout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex-1 pb-28">
        <Outlet />
      </main>
      <nav className="pb-safe fixed inset-x-0 bottom-0 border-t border-line bg-white">
        <div className="mx-auto flex max-w-md items-center pr-4">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs -outline-offset-2 ${isActive ? 'font-semibold text-brand' : 'text-muted'}`
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                <path d={t.icon} />
              </svg>
              {t.label}
            </NavLink>
          ))}
          <Link to="/novo" className="ml-2 flex h-11 items-center rounded-lg bg-brand px-5 font-semibold text-white active:bg-brand-dark">
            Lançar
          </Link>
        </div>
      </nav>
    </div>
  )
}
