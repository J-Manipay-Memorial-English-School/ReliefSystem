import { createInitialDemoState } from "./demoSeed"
import type { DemoState } from "./demoSeed"

export const DEMO_SESSION_KEY = "reliefms_copycat_demo_v1"

function cloneState(state: DemoState): DemoState {
  return JSON.parse(JSON.stringify(state)) as DemoState
}

export function writeDemoState(state: DemoState): DemoState {
  const snapshot = cloneState(state)
  try {
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(snapshot))
  } catch {
    /* Ignore sessionStorage errors in restricted browser modes. */
  }
  return snapshot
}

export function resetDemoSession(): DemoState {
  return writeDemoState(createInitialDemoState())
}

export function readDemoState(): DemoState {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY)
    if (!raw) return resetDemoSession()
    return JSON.parse(raw) as DemoState
  } catch {
    return resetDemoSession()
  }
}

export function generateDemoId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}