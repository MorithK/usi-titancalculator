
import { useState, type ReactNode } from 'react'
import { Popover } from '@base-ui/react/popover'
import {
  LayoutDashboard,
  Layers,
  Orbit,
  Users,
  FlaskConical,
  GitCompareArrows,
  LogOut,
  LogIn,
  FileUp,
  type LucideIcon
} from 'lucide-react'

type Section =
  | 'overview'
  | 'core'
  | 'warp'
  | 'crew'
  | 'synth'
  | 'simulation'
  | 'saveImport'  

type NavItem = {
  id: Section
  label: string
  icon: LucideIcon
}

const navigation: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'core', label: 'Core & Upgrades', icon: Layers },
  { id: 'warp', label: 'Warp', icon: Orbit },
  { id: 'crew', label: 'Crew', icon: Users },
  { id: 'synth', label: 'Synth', icon: FlaskConical },
  { id: 'simulation', label: 'Simulation', icon: GitCompareArrows },
  { id: 'saveImport', label: 'Save Game Import', icon: FileUp }
]

/**
 * Configures the shared application shell.
 *
 * Authenticated sessions provide account details and
 * a logout callback.
 *
 * Guest sessions can use the same navigation without
 * requiring an account or accessing private player data.
 */
type AppShellProps = {
  userEmail?: string
  onSignOut?: () => void
  guest?: boolean
  guestLogin?: ReactNode
  initialSection?: Section
  sections: Partial<Record<Section, ReactNode>>
  navigationDisabled?: boolean
}

/**
 * Renders the shared application navigation and content area.
 *
 * Guest and authenticated sessions use the same shell.
 * The caller controls which sections are available and
 * which player-data source those sections consume.
 */
export default function AppShell({
  userEmail,
  onSignOut,
  guest = false,
  guestLogin,
  initialSection = 'core',
  sections,
  navigationDisabled = false
}: AppShellProps) {

  /**
   * Tracks the currently selected navigation section.
   *
   * Guests initially open the import page because they
   * need a game save before running simulations.
   *
   * Authenticated users retain the existing Core landing page.
   */
  const [section, setSection] =
    useState<Section>(initialSection)

  function navigationButton(item: NavItem) {
    const active = section === item.id
    const Icon = item.icon

    return (
      <button
        key={item.id}
        type="button"
        disabled={navigationDisabled}
        onClick={() => setSection(item.id)}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-3 rounded-lg px-4 py-3
          text-sm font-medium transition-colors
          ${active
            ? 'bg-cyan-400/10 text-cyan-300'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
      >
        <Icon size={18} />
        <span className="whitespace-nowrap">{item.label}</span>
      </button>
    )
  }

  const selectedSection = navigation.find(
    item => item.id === section
  )

  return (
    <div className="flex h-dvh min-w-0 flex-col overflow-hidden bg-[#0B1120] text-slate-200">

      {/* Application header */}
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-3
        border-b border-slate-800 bg-[#111827] px-4 lg:px-6">

        <div>
          <h1 className="text-lg font-bold tracking-wide text-cyan-400">
            USI TITAN
          </h1>
          <p className="text-xs text-slate-500">
            Progression Calculator & Planner
          </p>
        </div>

        {/* Session controls are adapted to the current access mode. */}
        <div className="flex items-center gap-4">

          {guest ? (
            /**
             * Guest sessions do not have an authenticated
             * account or cloud persistence.
             */
            <>
              <span className="text-sm text-slate-400">
                Guest Workspace
              </span>
              {guestLogin && (
                <Popover.Root>
                  <Popover.Trigger
                    className="flex shrink-0 items-center gap-2 rounded-lg
                      border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800
                      focus-visible:outline-2 focus-visible:outline-cyan-400
                      data-[popup-open]:bg-slate-800"
                    aria-label="Log in"
                  >
                    <LogIn size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Log in</span>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
                      <Popover.Popup
                        initialFocus={true}
                        className="w-80 max-w-[calc(100vw-2rem)] rounded-xl border
                          border-slate-700 bg-[#111827] p-4 text-slate-200 shadow-xl
                          outline-none"
                      >
                        <Popover.Title className="mb-3 text-base font-semibold text-white">
                          Log in to your account
                        </Popover.Title>
                        {guestLogin}
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              )}
            </>
          ) : (
            <>
              {/* Display the signed-in account. */}
              <span className="hidden text-sm text-slate-400 sm:block">
                {userEmail ?? 'Signed in'}
              </span>

              {/* Only authenticated sessions can sign out. */}
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex items-center gap-2 rounded-lg
                    border border-slate-700 px-3 py-2 text-sm
                    hover:bg-slate-800"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">
                    Log out
                  </span>
                </button>
              )}
            </>
          )}

        </div>
      </header>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">

        {/* Desktop navigation */}
        <aside className="hidden min-h-0 w-60 shrink-0 flex-col overflow-y-auto
          border-r border-slate-800 bg-[#111827] p-4 lg:flex">

          <p className="mb-4 px-4 text-xs font-semibold
            uppercase tracking-widest text-slate-500">
            Navigation
          </p>

          <nav className="flex flex-col gap-1">
            {navigation.map(navigationButton)}
          </nav>
        </aside>

        {/* Small-screen navigation */}
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b
          border-slate-800 bg-[#111827] p-2 lg:hidden">
          {navigation.map(navigationButton)}
        </nav>

        {/* Main workspace */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

          <div className="shrink-0 px-4 pt-4 pb-3 lg:px-6 lg:pt-5">
            <h2 className="text-2xl font-semibold text-white">
              {selectedSection?.label}
            </h2>
          </div>

          {/* Core has two separate scroll regions; other tabs scroll here. */}
          <div key={section} className={`min-h-0 min-w-0 flex-1 px-4 pb-4 lg:px-6 lg:pb-6 ${section === 'core' ? 'flex flex-col overflow-hidden' : 'overflow-auto'}`}>
          {sections[section] ?? (
              <div className="rounded-xl border border-slate-800
              bg-[#111827] p-8">
              <h3 className="text-lg font-semibold text-white">
                {selectedSection?.label}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                This section is ready for development.
              </p>
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  )
}
