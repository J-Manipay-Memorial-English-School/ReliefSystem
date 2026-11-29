import type { TimetableEntry } from "../types"
import { normalizeSlotText } from "../utils/reliefEngine"
import {
  generateDemoId,
  readDemoState,
  writeDemoState,
} from "../data/demoStorage"

type UpdateTimetablePeriodRequest = {
  teacherId: string
  day: string
  period: number
  status: "FREE" | "LESSON"
  className?: string
  subject?: string
}

type UpdateTimetablePeriodResponse = {
  message?: string
  status: "FREE" | "LESSON"
  entry?: TimetableEntry
}

export async function updateTimetablePeriod(
  data: UpdateTimetablePeriodRequest
): Promise<UpdateTimetablePeriodResponse> {
  const state = readDemoState()
  const teacher = state.teachers.find((t) => t.id === data.teacherId)
  if (!teacher || !teacher.active) {
    throw new Error("Select an active teacher before updating timetable periods.")
  }

  const normalizedDay = normalizeSlotText(data.day)
  const existing = state.timetables.find(
    (item) =>
      item.teacherId === data.teacherId &&
      normalizeSlotText(item.day) === normalizedDay &&
      item.period === data.period
  )

  if (data.status === "FREE") {
    const nextTimetables = existing
      ? state.timetables.filter((item) => item.id !== existing.id)
      : state.timetables

    const nextProgress = [
      ...state.timetableProgress.filter(
        (item) =>
          !(
            item.teacherId === data.teacherId &&
            normalizeSlotText(item.day) === normalizedDay &&
            item.period === data.period
          )
      ),
      {
        teacherId: data.teacherId,
        day: data.day,
        period: data.period,
        status: "FREE" as const,
      },
    ]

    writeDemoState({
      ...state,
      timetables: nextTimetables,
      timetableProgress: nextProgress,
      deactivations: existing
        ? state.deactivations.map((deact) => ({
            ...deact,
            overrides: deact.overrides.filter(
              (ovr) => ovr.timetableEntryId !== existing.id
            ),
          }))
        : state.deactivations,
    })

    return {
      message: `${data.day} Period ${data.period} saved as Free.`,
      status: "FREE",
    }
  }

  const cleanClassName = data.className?.trim() ?? ""
  const cleanSubject = data.subject?.trim() ?? ""
  if (!cleanClassName || !cleanSubject) {
    throw new Error("Please select both a subject and a class.")
  }

  const updatedEntry: TimetableEntry = existing
    ? {
        ...existing,
        className: cleanClassName,
        subject: cleanSubject,
      }
    : {
        id: generateDemoId("tt"),
        teacherId: data.teacherId,
        day: data.day,
        period: data.period,
        className: cleanClassName,
        subject: cleanSubject,
      }

  const nextTimetables = existing
    ? state.timetables.map((item) =>
        item.id === existing.id ? updatedEntry : item
      )
    : [...state.timetables, updatedEntry]

  const nextProgress = [
    ...state.timetableProgress.filter(
      (item) =>
        !(
          item.teacherId === data.teacherId &&
          normalizeSlotText(item.day) === normalizedDay &&
          item.period === data.period
        )
    ),
    {
      teacherId: data.teacherId,
      day: data.day,
      period: data.period,
      status: "LESSON" as const,
    },
  ]

  writeDemoState({
    ...state,
    timetables: nextTimetables,
    timetableProgress: nextProgress,
  })

  return {
    message: "Timetable period updated.",
    status: "LESSON",
    entry: updatedEntry,
  }
}