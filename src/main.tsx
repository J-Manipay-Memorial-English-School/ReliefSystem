import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { SchoolDataProvider } from "./context/SchoolDataContext"
import { resetDemoSession } from "./data/demoStorage"

// Reset sessionStorage back to initial seeded demo data on every page load/reload.
resetDemoSession()

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    resetDemoSession()
    window.location.reload()
  }
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SchoolDataProvider>
      <App />
    </SchoolDataProvider>
  </StrictMode>
)