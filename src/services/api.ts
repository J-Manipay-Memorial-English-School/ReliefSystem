import type {
  Absence,
  DeactivationPeriodType,
  ReliefAssignment,
  Teacher,
  TeacherDeactivation,
  TeacherDeactivationOverride,
  TeacherUnavailability,
  TimetableEntry,
} from "../types"
import {
  doDateRangesOverlap,
  getDayName,
  isTeacherAbsentDuringPeriod,
  normalizeSlotText,
} from "../utils/reliefEngine"
import {
  generateDemoId,
  readDemoState,
  writeDemoState,
} from "../data/demoStorage"

function normalizeSubjectsInput(subjects: string[]): string[] {
  const seen = new Set<string>()
  const clean: string[] = []
  for (const subject of subjects) {
    const trimmed = subject.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      clean.push(trimmed)
    }
  }
  return clean
}

// =====================================================
// SCHOOL & TEACHERS - SESSION STORAGE DEMO
// =====================================================

export async function fetchSchoolName(): Promise<string> {
  return readDemoState().schoolName
}

export async function fetchTeachers(): Promise<Teacher[]> {
  return fetchCloudTeachers()
}

export async function fetchCloudTeachers(): Promise<Teacher[]> {
  return [...readDemoState().teachers].sort(
    (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)
  )
}

export async function createCloudTeacher(
  name: string,
  subjects: string[]
): Promise<Teacher> {
  if (!name.trim()) {
    throw new Error("Teacher name is required.")
  }
  const cleanSubjects = normalizeSubjectsInput(subjects)
  if (cleanSubjects.length === 0) {
    throw new Error("At least one subject is required.")
  }

  const state = readDemoState()
  const teacher: Teacher = {
    id: generateDemoId("t"),
    name: name.trim(),
    subjects: cleanSubjects,
    active: true,
  }
  writeDemoState({
    ...state,
    teachers: [...state.teachers, teacher],
    lifetimeCounts: {
      ...state.lifetimeCounts,
      [teacher.id]: 0,
    },
  })
  return teacher
}

export async function updateCloudTeacher(
  teacherId: string,
  name: string,
  subjects: string[]
): Promise<Teacher> {
  if (!name.trim()) {
    throw new Error("Teacher name is required.")
  }
  const cleanSubjects = normalizeSubjectsInput(subjects)
  if (cleanSubjects.length === 0) {
    throw new Error("At least one subject is required.")
  }

  const state = readDemoState()
  const target = state.teachers.find((t) => t.id === teacherId)
  if (!target) {
    throw new Error("Teacher not found or access denied.")
  }
  const updated: Teacher = {
    ...target,
    name: name.trim(),
    subjects: cleanSubjects,
  }
  writeDemoState({
    ...state,
    teachers: state.teachers.map((t) => (t.id === teacherId ? updated : t)),
  })
  return updated
}

export async function updateCloudTeacherStatus(
  teacherId: string,
  active: boolean
): Promise<Teacher> {
  const state = readDemoState()
  const target = state.teachers.find((t) => t.id === teacherId)
  if (!target) {
    throw new Error("Teacher not found or access denied.")
  }
  const updated: Teacher = { ...target, active }
  writeDemoState({
    ...state,
    teachers: state.teachers.map((t) => (t.id === teacherId ? updated : t)),
  })
  return updated
}

export async function deleteCloudTeacher(teacherId: string): Promise<void> {
  const state = readDemoState()
  const target = state.teachers.find((t) => t.id === teacherId)
  if (!target) {
    throw new Error("Teacher not found or access denied.")
  }

  const hasHistory =
    state.timetables.some((t) => t.teacherId === teacherId) ||
    state.absences.some((a) => a.teacherId === teacherId) ||
    state.assignments.some(
      (r) => r.absentTeacherId === teacherId || r.reliefTeacherId === teacherId
    )
  if (hasHistory) {
    throw new Error(
      "Cannot delete this teacher because they have timetable, absence, or relief records. Deactivate them instead to preserve history."
    )
  }

  writeDemoState({
    ...state,
    teachers: state.teachers.filter((t) => t.id !== teacherId),
    unavailabilities: state.unavailabilities.filter(
      (u) => u.teacherId !== teacherId
    ),
    deactivations: state.deactivations.filter((d) => d.teacherId !== teacherId),
  })
}

// =====================================================
// CUSTOM-PERIOD DEACTIVATION & OVERRIDE WORKFLOW
// =====================================================

export async function fetchTeacherDeactivations(): Promise<
  TeacherDeactivation[]
> {
  return [...readDemoState().deactivations].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  )
}

export async function deactivateTeacherWithOverrides(input: {
  teacherId: string
  periodType: DeactivationPeriodType
  startDate: string
  endDate: string
  monthLabel: string
  reason: string
  overrides: Array<{ timetableEntryId: string; substituteTeacherId: string }>
}): Promise<string> {
  if (!input.startDate || !input.endDate || input.startDate > input.endDate) {
    throw new Error("Invalid deactivation date range.")
  }

  const state = readDemoState()
  const target = state.teachers.find((t) => t.id === input.teacherId)
  if (!target) {
    throw new Error("Teacher not found.")
  }

  const deactivationId = generateDemoId("deact")
  const seenSubSlots = new Set<string>()
  const nextOverrides: TeacherDeactivationOverride[] = []

  for (const item of input.overrides) {
    const entry = state.timetables.find(
      (tt) => tt.id === item.timetableEntryId && tt.teacherId === input.teacherId
    )
    if (!entry) {
      throw new Error(
        "Invalid timetable entry reference for teacher deactivation."
      )
    }

    const sub = state.teachers.find((t) => t.id === item.substituteTeacherId)
    if (!sub || !sub.active || sub.id === input.teacherId) {
      throw new Error(
        "Each affected period must have a valid active substitute teacher."
      )
    }

    const normalizedDay = normalizeSlotText(entry.day)
    const slotKey = `${sub.id}:${normalizedDay}:${entry.period}`
    if (seenSubSlots.has(slotKey)) {
      throw new Error(
        `Substitute teacher cannot be double-booked for ${entry.day} Period ${entry.period}.`
      )
    }
    seenSubSlots.add(slotKey)

    const hasRegularClass = state.timetables.some(
      (tt) =>
        tt.teacherId === sub.id &&
        normalizeSlotText(tt.day) === normalizedDay &&
        tt.period === entry.period
    )
    if (hasRegularClass) {
      throw new Error(
        `Substitute teacher already has a regular class on ${entry.day} Period ${entry.period}.`
      )
    }

    const hasOverlappingOverride = state.deactivations.some(
      (deact) =>
        deact.active &&
        doDateRangesOverlap(
          deact.startDate,
          deact.endDate,
          input.startDate,
          input.endDate
        ) &&
        deact.overrides.some(
          (ovr) =>
            ovr.active &&
            ovr.substituteTeacherId === sub.id &&
            normalizeSlotText(ovr.day) === normalizedDay &&
            ovr.period === entry.period
        )
    )
    if (hasOverlappingOverride) {
      throw new Error(
        `Substitute teacher already covers another deactivation override on ${entry.day} Period ${entry.period}.`
      )
    }

    nextOverrides.push({
      id: generateDemoId("ovr"),
      deactivationId,
      timetableEntryId: entry.id,
      absentTeacherId: input.teacherId,
      substituteTeacherId: sub.id,
      day: entry.day,
      period: entry.period,
      className: entry.className,
      subject: entry.subject,
      startDate: input.startDate,
      endDate: input.endDate,
      active: true,
    })
  }

  const nowIso = new Date().toISOString()
  const newDeactivation: TeacherDeactivation = {
    id: deactivationId,
    teacherId: input.teacherId,
    periodType: input.periodType,
    startDate: input.startDate,
    endDate: input.endDate,
    monthLabel: input.monthLabel.trim(),
    reason: input.reason.trim(),
    active: true,
    createdAt: nowIso,
    reactivatedAt: null,
    overrides: nextOverrides,
  }

  writeDemoState({
    ...state,
    teachers: state.teachers.map((t) =>
      t.id === input.teacherId ? { ...t, active: false } : t
    ),
    deactivations: [
      newDeactivation,
      ...state.deactivations.map((deact) =>
        deact.teacherId === input.teacherId && deact.active
          ? {
              ...deact,
              active: false,
              reactivatedAt: deact.reactivatedAt ?? nowIso,
              overrides: deact.overrides.map((ovr) => ({
                ...ovr,
                active: false,
              })),
            }
          : deact
      ),
    ],
  })

  return deactivationId
}

export async function reactivateTeacherWithRestore(
  teacherId: string
): Promise<void> {
  const state = readDemoState()
  const target = state.teachers.find((t) => t.id === teacherId)
  if (!target) {
    throw new Error("Teacher not found.")
  }

  const nowIso = new Date().toISOString()
  writeDemoState({
    ...state,
    teachers: state.teachers.map((t) =>
      t.id === teacherId ? { ...t, active: true } : t
    ),
    deactivations: state.deactivations.map((deact) =>
      deact.teacherId === teacherId && deact.active
        ? {
            ...deact,
            active: false,
            reactivatedAt: nowIso,
            overrides: deact.overrides.map((ovr) => ({
              ...ovr,
              active: false,
            })),
          }
        : deact
    ),
  })
}

// =====================================================
// PERIOD-LEVEL TEACHER UNAVAILABILITY
// =====================================================

export async function fetchTeacherUnavailabilities(): Promise<
  TeacherUnavailability[]
> {
  return [...readDemoState().unavailabilities]
}

export async function createTeacherUnavailability(
  input: Omit<TeacherUnavailability, "id">
): Promise<TeacherUnavailability> {
  if (!input.teacherId) {
    throw new Error("Please select a teacher.")
  }
  if (input.periods.length === 0) {
    throw new Error("Select at least one period.")
  }
  if (input.scope === "date" && !input.date) {
    throw new Error("Select a date for date-specific unavailability.")
  }
  if (input.scope === "weekly" && !input.day) {
    throw new Error("Select a day for weekly unavailability.")
  }

  const state = readDemoState()
  const record: TeacherUnavailability = {
    id: generateDemoId("unav"),
    teacherId: input.teacherId,
    scope: input.scope,
    date: input.scope === "date" ? input.date : null,
    day: input.scope === "weekly" ? input.day : null,
    periods: [...new Set(input.periods)].sort((a, b) => a - b),
    reason: input.reason.trim(),
  }

  writeDemoState({
    ...state,
    unavailabilities: [record, ...state.unavailabilities],
  })
  return record
}

export async function deleteTeacherUnavailability(id: string): Promise<void> {
  const state = readDemoState()
  const exists = state.unavailabilities.some((u) => u.id === id)
  if (!exists) {
    throw new Error("Unavailability record not found or access denied.")
  }
  writeDemoState({
    ...state,
    unavailabilities: state.unavailabilities.filter((u) => u.id !== id),
  })
}

// =====================================================
// GRADES AND CLASSES
// =====================================================

export interface CloudGrade {
  id: string
  name: string
}

export interface CloudSchoolClass {
  id: string
  grade_id: string
  section: string
}

export interface CloudSchoolConfiguration {
  grades: CloudGrade[]
  classes: CloudSchoolClass[]
}

export type SchoolGrade = {
  id: string
  name: string
}

export type SchoolClass = {
  id: string
  gradeId: string
  section: string
  name: string
}

export type SchoolConfiguration = {
  grades: SchoolGrade[]
  classes: SchoolClass[]
}

export async function fetchCloudConfiguration(): Promise<CloudSchoolConfiguration> {
  const state = readDemoState()
  return {
    grades: [...state.grades],
    classes: state.classes.map((c) => ({
      id: c.id,
      grade_id: c.gradeId,
      section: c.section,
    })),
  }
}

export async function fetchSchoolConfiguration(): Promise<SchoolConfiguration> {
  const state = readDemoState()
  return {
    grades: [...state.grades],
    classes: state.classes.map((c) => ({
      id: c.id,
      gradeId: c.gradeId,
      section: c.section,
      name: `${
        state.grades.find((g) => g.id === c.gradeId)?.name ?? "Grade"
      } ${c.section}`,
    })),
  }
}

export async function createCloudGrade(name: string): Promise<CloudGrade> {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new Error("Grade name is required.")
  }
  const state = readDemoState()
  if (
    state.grades.some((g) => g.name.toLowerCase() === trimmed.toLowerCase())
  ) {
    throw new Error("Grade already exists.")
  }
  const created: CloudGrade = { id: generateDemoId("g"), name: trimmed }
  writeDemoState({
    ...state,
    grades: [...state.grades, created],
  })
  return created
}

export const createGrade = createCloudGrade

export async function createCloudClass(
  gradeId: string,
  section: string
): Promise<CloudSchoolClass> {
  const trimmed = section.trim()
  if (!trimmed) {
    throw new Error("Class section is required.")
  }
  const state = readDemoState()
  const grade = state.grades.find((g) => g.id === gradeId)
  if (!grade) {
    throw new Error("Grade not found in your school.")
  }
  if (
    state.classes.some(
      (c) =>
        c.gradeId === gradeId &&
        c.section.toLowerCase() === trimmed.toLowerCase()
    )
  ) {
    throw new Error("Class section already exists for this grade.")
  }
  const id = generateDemoId("c")
  writeDemoState({
    ...state,
    classes: [...state.classes, { id, gradeId, section: trimmed }],
  })
  return { id, grade_id: gradeId, section: trimmed }
}

export async function createSchoolClass(
  gradeId: string,
  section: string
): Promise<SchoolClass> {
  const result = await createCloudClass(gradeId, section)
  const state = readDemoState()
  const gradeName =
    state.grades.find((g) => g.id === gradeId)?.name ?? "Grade"
  return {
    id: result.id,
    gradeId: result.grade_id,
    section: result.section,
    name: `${gradeName} ${result.section}`,
  }
}

export async function deleteCloudClass(
  classId: string
): Promise<{ message: string }> {
  const state = readDemoState()
  if (!state.classes.some((c) => c.id === classId)) {
    throw new Error("Class not found or access denied.")
  }
  writeDemoState({
    ...state,
    classes: state.classes.filter((c) => c.id !== classId),
  })
  return { message: "Class deleted successfully." }
}

export const deleteSchoolClass = deleteCloudClass

export async function deleteCloudGrade(
  gradeId: string
): Promise<{ message: string }> {
  const state = readDemoState()
  if (state.classes.some((c) => c.gradeId === gradeId)) {
    throw new Error("Cannot delete this grade while it contains classes.")
  }
  if (!state.grades.some((g) => g.id === gradeId)) {
    throw new Error("Grade not found or access denied.")
  }
  writeDemoState({
    ...state,
    grades: state.grades.filter((g) => g.id !== gradeId),
  })
  return { message: "Grade deleted successfully." }
}

export const deleteGrade = deleteCloudGrade

// =====================================================
// TIMETABLES & PROGRESS
// =====================================================

export async function fetchTimetables(): Promise<TimetableEntry[]> {
  return [...readDemoState().timetables]
}

export async function createTimetable(
  entry: Omit<TimetableEntry, "id">
): Promise<TimetableEntry> {
  const state = readDemoState()
  const teacher = state.teachers.find((t) => t.id === entry.teacherId)
  if (!teacher || !teacher.active) {
    throw new Error("Select an active teacher before saving timetable entries.")
  }
  const duplicate = state.timetables.some(
    (item) =>
      item.teacherId === entry.teacherId &&
      normalizeSlotText(item.day) === normalizeSlotText(entry.day) &&
      item.period === entry.period
  )
  if (duplicate) {
    throw new Error(
      `This teacher already has a lesson scheduled for ${entry.day} Period ${entry.period}.`
    )
  }

  const created: TimetableEntry = {
    id: generateDemoId("tt"),
    teacherId: entry.teacherId,
    className: entry.className.trim(),
    subject: entry.subject.trim(),
    day: entry.day,
    period: entry.period,
  }

  const nextProgress = [
    ...state.timetableProgress.filter(
      (item) =>
        !(
          item.teacherId === created.teacherId &&
          normalizeSlotText(item.day) === normalizeSlotText(created.day) &&
          item.period === created.period
        )
    ),
    {
      teacherId: created.teacherId,
      day: created.day,
      period: created.period,
      status: "LESSON" as const,
    },
  ]

  writeDemoState({
    ...state,
    timetables: [...state.timetables, created],
    timetableProgress: nextProgress,
  })
  return created
}

export async function deleteTimetable(id: string): Promise<void> {
  const state = readDemoState()
  const target = state.timetables.find((t) => t.id === id)
  if (!target) return

  writeDemoState({
    ...state,
    timetables: state.timetables.filter((t) => t.id !== id),
    timetableProgress: state.timetableProgress.filter(
      (item) =>
        !(
          item.teacherId === target.teacherId &&
          normalizeSlotText(item.day) === normalizeSlotText(target.day) &&
          item.period === target.period
        )
    ),
    deactivations: state.deactivations.map((deact) => ({
      ...deact,
      overrides: deact.overrides.filter((ovr) => ovr.timetableEntryId !== id),
    })),
  })
}

export type TimetableProgress = {
  day: string
  period: number
  status: "FREE" | "LESSON"
}

export async function saveFreePeriod(
  teacherId: string,
  day: string,
  period: number
): Promise<unknown> {
  const state = readDemoState()
  const nextProgress = [
    ...state.timetableProgress.filter(
      (item) =>
        !(
          item.teacherId === teacherId &&
          normalizeSlotText(item.day) === normalizeSlotText(day) &&
          item.period === period
        )
    ),
    { teacherId, day, period, status: "FREE" as const },
  ]
  writeDemoState({
    ...state,
    timetableProgress: nextProgress,
  })
  return { status: "FREE" }
}

export async function fetchTimetableProgress(
  teacherId: string
): Promise<TimetableProgress[]> {
  return readDemoState()
    .timetableProgress.filter((item) => item.teacherId === teacherId)
    .map(({ day, period, status }) => ({ day, period, status }))
}

// =====================================================
// ABSENCES
// =====================================================

export async function fetchAbsences(): Promise<Absence[]> {
  return [...readDemoState().absences].sort((a, b) =>
    b.date.localeCompare(a.date)
  )
}

export async function fetchAbsencesByDate(date: string): Promise<Absence[]> {
  const cleanDate = date.trim()
  return readDemoState().absences.filter((a) => a.date.trim() === cleanDate)
}

export async function createAbsence(
  absence: Omit<Absence, "id">
): Promise<Absence> {
  const state = readDemoState()
  const cleanDate = absence.date.trim()
  const cleanPeriods = [...new Set(absence.absentPeriods)].sort((a, b) => a - b)
  const existing = state.absences.find(
    (item) =>
      item.teacherId === absence.teacherId && item.date.trim() === cleanDate
  )

  if (existing) {
    const merged: Absence = {
      ...existing,
      reason: absence.reason.trim() || existing.reason,
      absentPeriods: [
        ...new Set([...existing.absentPeriods, ...cleanPeriods]),
      ].sort((a, b) => a - b),
    }
    writeDemoState({
      ...state,
      absences: state.absences.map((item) =>
        item.id === existing.id ? merged : item
      ),
    })
    return merged
  }

  const created: Absence = {
    id: generateDemoId("abs"),
    teacherId: absence.teacherId,
    date: cleanDate,
    reason: (absence.reason ?? "").trim(),
    absentPeriods: cleanPeriods,
  }
  writeDemoState({
    ...state,
    absences: [created, ...state.absences],
  })
  return created
}

export async function deleteAbsence(id: string): Promise<void> {
  const state = readDemoState()
  writeDemoState({
    ...state,
    absences: state.absences.filter((a) => a.id !== id),
  })
}

// =====================================================
// RELIEF ASSIGNMENTS
// =====================================================

export async function fetchReliefAssignments(): Promise<ReliefAssignment[]> {
  return [...readDemoState().assignments].sort(
    (a, b) => b.date.localeCompare(a.date) || a.period - b.period
  )
}

export async function fetchReliefAssignmentsByDate(
  date: string
): Promise<ReliefAssignment[]> {
  const cleanDate = date.trim()
  return readDemoState()
    .assignments.filter((a) => a.date.trim() === cleanDate)
    .sort((a, b) => a.period - b.period)
}

export async function createReliefAssignment(
  assignment: Omit<ReliefAssignment, "id">
): Promise<ReliefAssignment> {
  const state = readDemoState()
  const cleanDate = assignment.date.trim()
  const cleanClass = assignment.className.trim()

  const teacherDoubleBooked = state.assignments.some(
    (a) =>
      a.date.trim() === cleanDate &&
      a.period === assignment.period &&
      a.reliefTeacherId === assignment.reliefTeacherId
  )
  if (teacherDoubleBooked) {
    throw new Error(
      "This teacher is already assigned to another relief lesson in this period."
    )
  }

  const lessonAlreadyCovered = state.assignments.some(
    (a) =>
      a.date.trim() === cleanDate &&
      a.period === assignment.period &&
      normalizeSlotText(a.className) === normalizeSlotText(cleanClass) &&
      a.absentTeacherId === assignment.absentTeacherId
  )
  if (lessonAlreadyCovered) {
    throw new Error("This affected lesson already has a relief assignment.")
  }

  const created: ReliefAssignment = {
    id: generateDemoId("rel"),
    date: cleanDate,
    period: assignment.period,
    className: cleanClass,
    absentTeacherId: assignment.absentTeacherId,
    reliefTeacherId: assignment.reliefTeacherId,
    subject: assignment.subject.trim(),
  }

  writeDemoState({
    ...state,
    assignments: [...state.assignments, created],
    lifetimeCounts: {
      ...state.lifetimeCounts,
      [created.reliefTeacherId]:
        (state.lifetimeCounts[created.reliefTeacherId] ?? 0) + 1,
    },
  })
  return created
}

export async function deleteReliefAssignment(
  assignmentId: string
): Promise<void> {
  const state = readDemoState()
  const target = state.assignments.find((a) => a.id === assignmentId)
  if (!target) return

  writeDemoState({
    ...state,
    assignments: state.assignments.filter((a) => a.id !== assignmentId),
    lifetimeCounts: {
      ...state.lifetimeCounts,
      [target.reliefTeacherId]: Math.max(
        0,
        (state.lifetimeCounts[target.reliefTeacherId] ?? 0) - 1
      ),
    },
  })
}

export async function replaceReliefAssignment(
  assignmentId: string,
  newReliefTeacherId: string
): Promise<void> {
  const state = readDemoState()
  const target = state.assignments.find((a) => a.id === assignmentId)
  if (!target) {
    throw new Error("Relief assignment not found.")
  }

  const doubleBooked = state.assignments.some(
    (a) =>
      a.id !== assignmentId &&
      a.date.trim() === target.date.trim() &&
      a.period === target.period &&
      a.reliefTeacherId === newReliefTeacherId
  )
  if (doubleBooked) {
    throw new Error(
      "Replacement teacher is already assigned during this period."
    )
  }

  const oldId = target.reliefTeacherId
  writeDemoState({
    ...state,
    assignments: state.assignments.map((a) =>
      a.id === assignmentId ? { ...a, reliefTeacherId: newReliefTeacherId } : a
    ),
    lifetimeCounts: {
      ...state.lifetimeCounts,
      [oldId]: Math.max(0, (state.lifetimeCounts[oldId] ?? 0) - 1),
      [newReliefTeacherId]: (state.lifetimeCounts[newReliefTeacherId] ?? 0) + 1,
    },
  })
}

// =====================================================
// ACADEMIC YEAR & DASHBOARD STATS
// =====================================================

export type AcademicYearStatus = {
  year: number
  startDate: string
  timetableCount: number
  progressCount: number
  archivedYears: number
}

export async function fetchAcademicYear(): Promise<AcademicYearStatus> {
  return fetchCloudAcademicYear()
}

export async function fetchCloudAcademicYear(): Promise<AcademicYearStatus> {
  const state = readDemoState()
  return {
    year: state.academicYear,
    startDate: state.academicStartDate,
    timetableCount: state.timetables.length,
    progressCount: state.timetableProgress.filter((p) => p.status === "FREE")
      .length,
    archivedYears: state.archivedYears.length,
  }
}

export async function rolloverAcademicYear(
  newYear: number,
  startDate: string,
  confirmation: string
): Promise<void> {
  const state = readDemoState()
  if (newYear !== state.academicYear + 1) {
    throw new Error(`New Year must be ${state.academicYear + 1}.`)
  }
  if (startDate !== `${newYear}-01-01`) {
    throw new Error(`Start Date must be ${newYear}-01-01.`)
  }
  if (confirmation !== `RESET ${newYear}` && confirmation !== `START ${newYear}`) {
  throw new Error(`Confirmation text must match RESET ${newYear}.`)
}

  const archived = state.archivedYears.includes(state.academicYear)
    ? state.archivedYears
    : [...state.archivedYears, state.academicYear]

  writeDemoState({
    ...state,
    academicYear: newYear,
    academicStartDate: startDate,
    archivedYears: archived,
    timetables: [],
    timetableProgress: [],
    deactivations: [],
    teachers: state.teachers.map((t) => ({ ...t, active: true })),
  })
}

export type CloudDashboardStats = {
  absentTeachers: number
  reliefAssigned: number
  pendingRelief: number
}

export async function fetchCloudDashboardStats(
  date: string
): Promise<CloudDashboardStats> {
  const state = readDemoState()
  const cleanDate = date.trim()
  const dayName = getDayName(cleanDate)
  const normalizedDay = normalizeSlotText(dayName)

  const dailyAbsences = state.absences.filter(
    (a) => a.date.trim() === cleanDate
  )
  const absentTeacherIds = new Set(dailyAbsences.map((a) => a.teacherId))

  if (!normalizedDay) {
    return {
      absentTeachers: absentTeacherIds.size,
      reliefAssigned: 0,
      pendingRelief: 0,
    }
  }

  const affectedLessons = state.timetables.filter(
    (entry) =>
      normalizeSlotText(entry.day) === normalizedDay &&
      isTeacherAbsentDuringPeriod(
        entry.teacherId,
        cleanDate,
        entry.period,
        dailyAbsences
      )
  )

  const dailyAssignments = state.assignments.filter(
    (a) => a.date.trim() === cleanDate
  )

  const reliefAssigned = affectedLessons.filter((lesson) =>
    dailyAssignments.some(
      (a) =>
        a.period === lesson.period &&
        normalizeSlotText(a.className) === normalizeSlotText(lesson.className) &&
        a.absentTeacherId === lesson.teacherId
    )
  ).length

  return {
    absentTeachers: absentTeacherIds.size,
    reliefAssigned,
    pendingRelief: Math.max(0, affectedLessons.length - reliefAssigned),
  }
}

export async function fetchSchoolReliefCounts(): Promise<
  Record<string, number>
> {
  return { ...readDemoState().lifetimeCounts }
}