import { Suspense, lazy, useState } from "react"
import { useSchoolData } from "./context/SchoolDataContext"
import { resetDemoSession } from "./data/demoStorage"

const Dashboard = lazy(() => import("./pages/Dashboard"))
const Teachers = lazy(() => import("./pages/Teachers"))
const Timetables = lazy(() => import("./pages/Timetables"))
const Absences = lazy(() => import("./pages/Absences"))
const ReliefAssignments = lazy(() => import("./pages/ReliefAssignments"))
const UnplannedReliefs = lazy(() => import("./pages/UnplannedReliefs"))
const FullSummary = lazy(() => import("./pages/FullSummary"))

type Page =
  | "dashboard"
  | "teachers"
  | "timetables"
  | "absences"
  | "relief"
  | "unplanned"
  | "summary"

const navigation: {
  id: Page
  label: string
  icon: string
}[] = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "teachers", label: "Teachers", icon: "👩‍🏫" },
  { id: "timetables", label: "Timetables", icon: "📅" },
  { id: "absences", label: "Absences", icon: "📋" },
  { id: "relief", label: "Relief Assignments", icon: "🔄" },
  {
    id: "unplanned",
    label: "Unplanned Absences & Relief",
    icon: "🚨",
  },
  { id: "summary", label: "Full School Summary", icon: "📑" },
]

export default function App() {
  const { schoolName, refreshCoreData } = useSchoolData()
  const [currentPage, setCurrentPage] = useState<Page>("dashboard")
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetTick, setResetTick] = useState(0)
  const [resetNotice, setResetNotice] = useState("")

  function changePage(page: Page) {
    setCurrentPage(page)
    setMenuOpen(false)
    setResetNotice("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function handleResetDemo() {
    resetDemoSession()
    await refreshCoreData(true)
    setResetTick((prev) => prev + 1)
    setResetNotice(
      "Sample data restored to initial Oakridge Valley High School records."
    )
  }

  function renderPage() {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard key={`dashboard-${resetTick}`} />
      case "teachers":
        return <Teachers key={`teachers-${resetTick}`} />
      case "timetables":
        return <Timetables key={`timetables-${resetTick}`} />
      case "absences":
        return <Absences key={`absences-${resetTick}`} />
      case "relief":
        return <ReliefAssignments key={`relief-${resetTick}`} />
      case "unplanned":
        return <UnplannedReliefs key={`unplanned-${resetTick}`} />
      case "summary":
        return <FullSummary key={`summary-${resetTick}`} />
      default:
        return <Dashboard key={`default-${resetTick}`} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      {/* Demo Sandbox Notice Bar */}
      <div className="border-b border-amber-700/50 bg-amber-950/30 px-4 py-2 text-xs text-amber-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Interactive Exhibition Demo</strong> · Fictional school data (
            {schoolName}). Changes stay in this browser tab&apos;s{" "}
            <code className="rounded bg-slate-900 px-1.5 py-0.5 text-cyan-300">
              sessionStorage
            </code>{" "}
            and automatically reset on page reload.
          </span>
          <button
            type="button"
            onClick={() => {
              void handleResetDemo()
            }}
            className="rounded-md border border-amber-500/60 bg-amber-500/15 px-3 py-1 font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            Reset Sample Data
          </button>
        </div>
      </div>

      {/* Mobile header */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-4 lg:hidden">
        <div>
          <h1 className="text-xl font-bold text-cyan-400">ReliefMS</h1>
          <p className="text-xs text-slate-400">Teacher Relief Management</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void handleResetDemo()
            }}
            className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300"
          >
            Reset Demo
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            className="rounded-lg bg-slate-800 px-4 py-2 text-white"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      <div className="lg:flex">
        {/* Sidebar */}
        <aside
          className={`
            ${menuOpen ? "block" : "hidden"}
            w-full border-b border-slate-800 bg-slate-900
            lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64
            lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r
          `}
        >
          <div className="hidden border-b border-slate-800 p-6 lg:block">
            <h1 className="text-2xl font-bold tracking-tight text-cyan-400">
              ReliefMS
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Teacher Relief Management
            </p>
          </div>

          <nav aria-label="Main navigation" className="space-y-2 p-4">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => changePage(item.id)}
                aria-current={currentPage === item.id ? "page" : undefined}
                className={`
                  flex w-full items-center gap-3 rounded-xl
                  px-4 py-3 text-left text-sm font-medium
                  transition-colors
                  ${
                    currentPage === item.id
                      ? "bg-cyan-500 text-slate-950"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }
                `}
              >
                <span aria-hidden="true" className="text-lg">
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden px-6 py-4 lg:block">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <p className="text-sm font-semibold text-cyan-300">
                System Information
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Daily relief assignments are managed separately from permanent
                weekly timetables.
              </p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <div className="hidden items-center justify-between border-b border-slate-800 bg-slate-900/60 px-8 py-5 lg:flex">
            <p className="text-sm text-slate-400">
              School Administration Portal
            </p>

            <div className="flex items-center gap-3">
              <span className="max-w-64 truncate text-xs text-slate-400">
                admin@oakridge-demo.edu ({schoolName})
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleResetDemo()
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Reset Sample Data
              </button>
            </div>
          </div>

          <main
            id="main-content"
            className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8"
          >
            {resetNotice && (
              <p
                role="status"
                className="mb-4 rounded-lg border border-green-800 bg-green-950/60 p-3 text-sm text-green-300"
              >
                {resetNotice}
              </p>
            )}

            <Suspense
              fallback={
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
                  Loading workspace...
                </div>
              }
            >
              {renderPage()}
            </Suspense>
          </main>

          <footer className="border-t border-slate-800 px-6 py-5 text-center text-xs text-slate-500">
            Teacher Relief Management System
          </footer>
        </div>
      </div>
    </div>
  )
}