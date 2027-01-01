const DB_NAME = 'gymcoach-local-pwa';
const DB_VERSION = 1;
const STATE_KEY = 'app-state';
const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_NAMES = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};
const EQUIPMENT_NAMES = {
  MACHINE: 'Machine',
  CABLE: 'Cable',
  DUMBBELL: 'Dumbbells',
  BARBELL: 'Barbell',
  BODYWEIGHT: 'Bodyweight',
  BANDS: 'Resistance band',
  CARDIO: 'Cardio',
  OTHER: 'Other',
};
const CATEGORY_NAMES = { COMPOUND: 'Compound', ISOLATION: 'Isolation', CARDIO: 'Cardio' };
const MUSCLE_NAMES = {
  CHEST: 'Chest',
  BACK_WIDTH: 'Back · width',
  BACK_THICKNESS: 'Back · thickness',
  SHOULDERS_FRONT: 'Shoulders · front',
  SHOULDERS_LATERAL: 'Shoulders · side',
  SHOULDERS_REAR: 'Shoulders · rear',
  BICEPS: 'Biceps',
  TRICEPS: 'Triceps',
  FOREARMS: 'Forearms',
  QUADS: 'Quadriceps',
  HAMSTRINGS: 'Hamstrings',
  GLUTES: 'Glutes',
  CALVES: 'Calves',
  ABS: 'Abdominals',
  LOWER_BACK: 'Lower back',
  OTHER: 'General / cardio',
};

const PLAN = {
  'upper-a': {
    name: 'Upper A',
    day: 'mon',
    kind: 'strength',
    exercises: [
      { name: 'Machine chest press', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Chest-supported machine row', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Neutral-grip lat pulldown', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Dumbbell lateral raise', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
      { name: 'Standing cable curl (straight bar)', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
      { name: 'Triceps pushdown (rope)', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
    ],
  },
  'lower-a': {
    name: 'Lower A',
    day: 'tue',
    kind: 'strength',
    exercises: [
      { name: 'Leg press (45 deg)', sets: 2, min: 8, max: 12, rir: 3, rest: 150 },
      { name: 'Seated leg curl', sets: 2, min: 10, max: 15, rir: 3, rest: 90 },
      { name: 'Dumbbell Romanian Deadlift', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Seated calf raise machine', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
      { name: 'Machine crunch', sets: 2, min: 10, max: 15, rir: 3, rest: 60 },
    ],
  },
  walk: {
    name: 'Easy walk (optional)',
    day: 'wed',
    kind: 'cardio',
    optional: true,
    description:
      'Begin with 20 easy minutes at a pace where conversation feels comfortable. After a comfortable week, add up to 5 minutes if you want; no speed or distance target. Shorten or skip freely. If you choose skipping rope instead, start with brief easy intervals (for example 3 × 20 seconds with 60 seconds rest) and add a round only after a comfortable, pain-free week. Walking remains the default.',
    exercises: [{ name: 'Walking', sets: 1, durationMin: 20, rpe: 3, rest: 0 }],
  },
  'upper-b': {
    name: 'Upper B',
    day: 'thu',
    kind: 'strength',
    exercises: [
      { name: 'Flat dumbbell bench press', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Seated cable row (close handles)', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Neutral-grip lat pulldown', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Face pull (rope)', sets: 2, min: 12, max: 15, rir: 3, rest: 75 },
      { name: 'Hammer curl (dumbbell)', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
      { name: 'Overhead cable triceps extension', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
    ],
  },
  'lower-b': {
    name: 'Lower B',
    day: 'fri',
    kind: 'strength',
    exercises: [
      { name: 'Goblet squat', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Dumbbell Romanian Deadlift', sets: 2, min: 8, max: 12, rir: 3, rest: 120 },
      { name: 'Seated leg curl', sets: 2, min: 10, max: 15, rir: 3, rest: 90 },
      { name: 'Leg extension', sets: 2, min: 10, max: 15, rir: 3, rest: 90 },
      { name: 'Seated calf raise machine', sets: 2, min: 10, max: 15, rir: 3, rest: 75 },
    ],
  },
};

const DEFAULT_SCHEDULE = {
  mon: 'upper-a',
  tue: 'lower-a',
  wed: 'walk',
  thu: 'upper-b',
  fri: 'lower-b',
  sat: null,
  sun: null,
};
const DEFAULT_STATE = {
  version: 1,
  profile: { displayName: '', bodyweightKg: null },
  schedule: { ...DEFAULT_SCHEDULE },
  dateOverrides: {},
  sessions: [],
  bodyweightEntries: [],
  activeSession: null,
};

let db;
let state;
let exercises = [];
let exerciseByName = new Map();
let exerciseMedia = {};
let currentView = 'today';
let selectedExerciseName = null;
let libraryQuery = '';
let libraryFilter = 'ALL';
let restTimerHandle = null;
let toastHandle = null;
let moveDateFrom = null;
let storagePersistence = 'checking';

const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function startOfWeek(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function keyForWeekday(date) {
  return DAY_KEYS[(date.getDay() + 6) % 7];
}

function dateLabel(date, options = { weekday: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(undefined, options).format(date);
}

function prettyDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function newId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `local-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('records'))
        database.createObjectStore('records', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Could not open private device storage.'));
  });
}

function readStoredState() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('records', 'readonly');
    const request = transaction.objectStore('records').get(STATE_KEY);
    request.onsuccess = () => resolve(request.result?.value ?? null);
    request.onerror = () => reject(request.error ?? new Error('Could not read saved data.'));
  });
}

function writeStoredState(value) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('records', 'readwrite');
    transaction.objectStore('records').put({ key: STATE_KEY, value });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save your data.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Saving was interrupted.'));
  });
}

async function persistState() {
  await writeStoredState(state);
}

function reconcileState(saved) {
  if (!saved || typeof saved !== 'object' || saved.version !== 1)
    return structuredClone(DEFAULT_STATE);
  return {
    ...structuredClone(DEFAULT_STATE),
    ...saved,
    profile: { ...DEFAULT_STATE.profile, ...(saved.profile ?? {}) },
    schedule: { ...DEFAULT_SCHEDULE, ...(saved.schedule ?? {}) },
    dateOverrides:
      saved.dateOverrides && typeof saved.dateOverrides === 'object' ? saved.dateOverrides : {},
    sessions: Array.isArray(saved.sessions) ? saved.sessions : [],
    bodyweightEntries: Array.isArray(saved.bodyweightEntries) ? saved.bodyweightEntries : [],
    activeSession:
      saved.activeSession && typeof saved.activeSession === 'object' ? saved.activeSession : null,
  };
}

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('show');
  clearTimeout(toastHandle);
  toastHandle = setTimeout(() => toastElement.classList.remove('show'), 2600);
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  );
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
    showToast(
      'Offline app files could not be cached yet. Open this page while online, then try again.',
    );
  });
}

async function askForPersistentStorage() {
  try {
    if (!navigator.storage?.persist) {
      storagePersistence = 'not-supported';
      return;
    }
    storagePersistence = (await navigator.storage.persist()) ? 'granted' : 'not-guaranteed';
  } catch {
    storagePersistence = 'not-guaranteed';
  }
}

function setPrivacyStatus() {
  const status = document.querySelector('#privacy-status');
  status.innerHTML = '<span class="privacy-dot"></span>On this device';
  status.title =
    'Workout data is stored in this browser on this device. No account or API is used.';
}

function muscleLabel(code) {
  return (
    MUSCLE_NAMES[code] ??
    String(code ?? 'Other')
      .toLowerCase()
      .replaceAll('_', ' ')
  );
}

function sourceMuscleLabel(value) {
  return String(value ?? '').replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function equipmentLabel(code) {
  return EQUIPMENT_NAMES[code] ?? 'Other';
}

function categoryLabel(code) {
  return CATEGORY_NAMES[code] ?? 'Exercise';
}

function getScheduledWorkout(date) {
  const dateKey = localDateKey(date);
  if (Object.prototype.hasOwnProperty.call(state.dateOverrides, dateKey)) {
    const override = state.dateOverrides[dateKey];
    return override ? (PLAN[override] ?? null) : null;
  }
  const workoutId = state.schedule[keyForWeekday(date)];
  return workoutId ? (PLAN[workoutId] ?? null) : null;
}

function formatEffort(set) {
  if (set.rir === null || set.rir === undefined) return 'Effort not recorded';
  return `${set.rir} RIR`;
}

function latestPerformance(name) {
  for (const session of [...state.sessions].sort((a, b) =>
    b.startedAt.localeCompare(a.startedAt),
  )) {
    const match = [...(session.logs ?? [])].reverse().find((entry) => entry.exerciseName === name);
    if (match) return { session, set: match };
  }
  return null;
}

function workoutTitle(id) {
  return PLAN[id]?.name ?? 'Workout';
}

function scheduledDates() {
  const start = startOfWeek();
  return DAY_KEYS.map((key, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { key, date, dateKey: localDateKey(date), workout: getScheduledWorkout(date) };
  });
}

function render() {
  document
    .querySelectorAll('.nav-item')
    .forEach((item) => item.classList.toggle('active', item.dataset.view === currentView));
  if (state.activeSession && currentView !== 'logger' && currentView !== 'exercise-detail') {
    app.innerHTML = renderResumeCard() + renderView();
  } else {
    app.innerHTML = renderView();
  }
  bindViewEvents();
}

function renderResumeCard() {
  return `<section class="card today" style="margin-bottom:14px">
    <div class="card-row"><div><p class="eyebrow">Workout in progress</p><h2>${escapeHtml(workoutTitle(state.activeSession.workoutId))}</h2>
    <p class="card-subtitle">Your unsaved session is saved on this device.</p></div></div>
    <div class="button-group"><button class="button primary" data-action="resume-session">Resume workout</button><button class="button ghost small-button" data-action="discard-session">Discard</button></div>
  </section>`;
}

function renderView() {
  if (currentView === 'today') return renderToday();
  if (currentView === 'exercises')
    return selectedExerciseName ? renderExerciseDetail() : renderExercises();
  if (currentView === 'progress') return renderProgress();
  if (currentView === 'data') return renderData();
  if (currentView === 'logger') return renderLogger();
  return renderToday();
}

function renderToday() {
  const todayKey = localDateKey();
  const todayWorkout = getScheduledWorkout(new Date());
  const week = scheduledDates();
  const recent = state.sessions
    .slice()
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 3);
  return `<div class="page-heading"><div><p class="eyebrow">Your private training space</p><h1>Today</h1><p class="muted no-margin">${escapeHtml(new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()))}</p></div><span class="pill">Offline-ready</span></div>
    <section class="card ${todayWorkout ? 'today' : ''}">
      <p class="eyebrow">Planned for today</p>
      ${
        todayWorkout
          ? `<h2>${escapeHtml(todayWorkout.name)}</h2><p class="card-subtitle">${todayWorkout.kind === 'cardio' ? escapeHtml(todayWorkout.description) : `${todayWorkout.exercises.length} exercises · about 45–70 min at an easy-to-moderate pace.`}</p>
      <div class="button-group"><button class="button primary full" data-action="start-workout" data-workout="${escapeHtml(getWorkoutIdForDate(new Date()))}" data-date="${todayKey}">Start planned workout</button></div>`
          : `<h2>Rest or choose a walk</h2><p class="card-subtitle">No strength workout is planned today. Keep the day easy, or move a workout if your week changed.</p>`
      }
    </section>
    <div class="section-heading"><h2>This week</h2><span class="pill">Mon–Sun</span></div>
    <div class="schedule-list">${week.map((day) => renderScheduleDay(day)).join('')}</div>
    <div class="section-heading"><h2>Training basics</h2></div>
    <section class="notice good"><strong>Start light and leave reps in reserve.</strong> Begin with two working sets per lift and about 3 reps in reserve. When all sets reach the top of the rep range with steady form and 2–3 reps left, add the smallest available load next time. Stop an exercise if you feel pain.</section>
    <section class="card" style="margin-top:12px"><h3>Warm up</h3><p class="card-subtitle">Use 5–8 minutes of easy movement. Before the first large exercise, add 1–3 gradually heavier, non-fatiguing warm-up sets. Warm-up sets are not working sets.</p></section>
    <div class="section-heading"><h2>Recent workouts</h2><span class="muted small">${state.sessions.length}</span></div>
    ${recent.length ? `<div class="history-list">${recent.map((session) => renderHistoryCard(session)).join('')}</div>` : `<div class="empty-state"><strong>No workouts logged yet</strong>Your completed sessions will appear here. Your log is saved only in this browser.</div>`}`;
}

function renderScheduleDay(day) {
  const dayKey = day.dateKey;
  const isToday = dayKey === localDateKey();
  const override = Object.prototype.hasOwnProperty.call(state.dateOverrides, dayKey);
  const workout = day.workout;
  const isSkipped = override && !workout;
  const label = `${DAY_NAMES[day.key]} · ${dateLabel(day.date, { month: 'short', day: 'numeric' })}`;
  if (!workout) {
    return `<article class="schedule-day ${isToday ? 'today' : ''} rest"><div class="schedule-date"><strong>${escapeHtml(DAY_NAMES[day.key].slice(0, 3))}</strong>${escapeHtml(dateLabel(day.date, { month: 'short', day: 'numeric' }))}${isToday ? '<br><span class="pill highlight">Today</span>' : ''}</div>
      <div class="schedule-content"><strong>${isSkipped ? 'Skipped this week' : day.key === 'sat' || day.key === 'sun' ? 'Rest day' : 'No workout planned'}</strong>
      ${isSkipped ? `<div class="button-group"><button class="button ghost small-button" data-action="undo-override" data-date="${dayKey}">Restore plan</button></div>` : ''}</div></article>`;
  }
  const optional = workout.optional ? '<span class="pill optional">Optional</span>' : '';
  const summary =
    workout.kind === 'cardio'
      ? 'Easy, conversational walk'
      : `${workout.exercises.length} exercises`;
  return `<article class="schedule-day ${isToday ? 'today' : ''}"><div class="schedule-date"><strong>${escapeHtml(DAY_NAMES[day.key].slice(0, 3))}</strong>${escapeHtml(dateLabel(day.date, { month: 'short', day: 'numeric' }))}${isToday ? '<br><span class="pill highlight">Today</span>' : ''}</div>
    <div class="schedule-content"><div class="card-row"><strong>${escapeHtml(workout.name)}</strong>${optional}</div><p class="card-subtitle">${escapeHtml(summary)}</p>
    <div class="button-group"><button class="button secondary small-button" data-action="start-workout" data-workout="${getWorkoutIdForDate(day.date)}" data-date="${dayKey}">Start</button><button class="button ghost small-button" data-action="move-workout" data-date="${dayKey}">Move</button><button class="button ghost small-button" data-action="skip-workout" data-date="${dayKey}">Skip</button></div></div></article>`;
}

function getWorkoutIdForDate(date) {
  const dateKey = localDateKey(date);
  if (Object.prototype.hasOwnProperty.call(state.dateOverrides, dateKey))
    return state.dateOverrides[dateKey] ?? '';
  return state.schedule[keyForWeekday(date)] ?? '';
}

function renderExercises() {
  const filtered = filterExercises();
  return `<button class="button ghost small-button back-button" data-action="back-home">‹ Back to today</button>
    <div class="page-heading"><div><p class="eyebrow">Browse offline</p><h1>Exercises</h1><p class="muted no-margin">${exercises.length} saved movements</p></div></div>
    <div class="search-row"><input id="exercise-search" class="input" type="search" value="${escapeHtml(libraryQuery)}" placeholder="Search exercises" autocomplete="off" />
      <div class="filter-chips">${['ALL', 'MACHINE', 'CABLE', 'DUMBBELL', 'BARBELL', 'BODYWEIGHT', 'BANDS', 'CARDIO'].map((filter) => `<button class="filter-chip ${libraryFilter === filter ? 'selected' : ''}" data-filter="${filter}">${filter === 'ALL' ? 'All' : escapeHtml(equipmentLabel(filter))}</button>`).join('')}</div></div>
    <div id="exercise-list" class="exercise-list">${filtered.map(renderExerciseRow).join('') || '<div class="empty-state">No exercises match. Try another search.</div>'}</div>`;
}

function filterExercises() {
  const query = libraryQuery.trim().toLowerCase();
  return exercises
    .filter((exercise) => {
      const searchable = `${exercise.name} ${exercise.muscleGroup} ${exercise.equipmentType} ${exercise.notes ?? ''} ${(exercise.primaryMuscles ?? []).join(' ')} ${(exercise.secondaryMuscles ?? []).join(' ')} ${(exercise.instructions ?? []).join(' ')}`;
      const matchesText = !query || searchable.toLowerCase().includes(query);
      const matchesEquipment = libraryFilter === 'ALL' || exercise.equipmentType === libraryFilter;
      return matchesText && matchesEquipment;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function renderExerciseRow(exercise) {
  const mark = escapeHtml(equipmentLabel(exercise.equipmentType).slice(0, 1));
  const primary = exercise.primaryMuscles?.length
    ? exercise.primaryMuscles.map(sourceMuscleLabel).join(', ')
    : muscleLabel(exercise.muscleGroup);
  return `<button class="exercise-row" data-action="open-exercise" data-name="${escapeHtml(exercise.name)}"><span class="exercise-thumb"><span class="thumb-placeholder" aria-hidden="true">${mark}</span></span><span class="exercise-row-copy"><strong>${escapeHtml(exercise.name)}</strong><span>${escapeHtml(equipmentLabel(exercise.equipmentType))} · ${escapeHtml(primary)}</span></span><span class="exercise-arrow" aria-hidden="true">›</span></button>`;
}

function renderExerciseDetail() {
  const exercise = exerciseByName.get(selectedExerciseName);
  if (!exercise) return renderExercises();
  const previous = latestPerformance(exercise.name);
  const primary = exercise.primaryMuscles?.length
    ? exercise.primaryMuscles.map(sourceMuscleLabel).join(', ')
    : muscleLabel(exercise.muscleGroup);
  const assisting = exercise.secondaryMuscles?.length
    ? exercise.secondaryMuscles.map(sourceMuscleLabel).join(', ')
    : 'Not specified by this catalog';
  const difficulty = exercise.difficulty
    ? exercise.difficulty[0].toUpperCase() + exercise.difficulty.slice(1)
    : 'Not specified by this catalog';
  const instructions = Array.isArray(exercise.instructions) ? exercise.instructions : [];
  const source = exercise.source;
  const visual = exerciseMedia[exercise.name];
  const visualBlock = visual
    ? `<div class="section-heading"><h2>Movement visual</h2></div><figure class="card exercise-media-card"><img class="exercise-hero-image" src="${escapeHtml(visual.asset)}" alt="${escapeHtml(visual.alt)}" decoding="async" fetchpriority="high"><figcaption>${visual.kind === 'animation' ? `3D movement example: <a href="${escapeHtml(visual.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(visual.sourceName)}</a>. This may be a related variation; compare its equipment, grip, and position with the written steps. Credits: ${escapeHtml(visual.attribution)}` : 'Original shaded 3D-style still illustration: START → MOVE. It shows the general movement pattern, not every machine/setup detail; use the written steps and ask gym staff if unsure.'}${visual.licenseUrl ? ` <a href="${escapeHtml(visual.licenseUrl)}" target="_blank" rel="noopener">${escapeHtml(visual.license)}</a>.` : ''}</figcaption></figure>`
    : '<div class="empty-state">No movement visual is available for this exercise yet.</div>';
  const planTargets = Object.values(PLAN).flatMap((workout) =>
    workout.exercises
      .filter((entry) => entry.name === exercise.name)
      .map((entry) => ({ workout, entry })),
  )[0];
  const related = exercises
    .filter((candidate) => {
      if (candidate.name === exercise.name || candidate.equipmentType === exercise.equipmentType)
        return false;
      return (
        candidate.muscleGroup === exercise.muscleGroup ||
        (exercise.primaryMuscles ?? []).some((muscle) =>
          candidate.name.toLowerCase().includes(muscle.toLowerCase()),
        )
      );
    })
    .slice(0, 4);
  const technique = instructions.length
    ? `<ol class="instruction-list">${instructions.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>`
    : `<p class="no-margin">${escapeHtml(exercise.notes || 'No technique note is available in the catalog for this exercise.')}</p><p class="muted small">A complete, source-checked setup and step-by-step guide is not available for this movement yet.</p>`;
  const breathing = instructions.some((step) => /inhale|exhale|breath/i.test(step))
    ? 'Breathing cues are included in the source steps above.'
    : 'This source does not provide a separate breathing cue; keep breathing comfortable and do not force a pattern.';
  return `<button class="button ghost small-button back-button" data-action="back-exercises">‹ Back to exercises</button>
    <div class="page-heading"><div><p class="eyebrow">${escapeHtml(categoryLabel(exercise.category))} · ${escapeHtml(equipmentLabel(exercise.equipmentType))}</p><h1>${escapeHtml(exercise.name)}</h1></div></div>
    ${visualBlock}
    ${source ? `<p class="muted small">Instructions from ${escapeHtml(source.name)} · ${escapeHtml(source.license)}. Original exercise text is shown without adding undocumented technique claims.</p>` : ''}
    <div class="section-heading"><h2>Exercise details</h2></div>
    <div class="detail-grid"><div class="detail-item"><span>Equipment required</span><strong>${escapeHtml(equipmentLabel(exercise.equipmentType))}</strong></div><div class="detail-item"><span>Main muscle group</span><strong>${escapeHtml(primary)}</strong></div><div class="detail-item"><span>Assisting muscles</span><strong>${escapeHtml(assisting)}</strong></div><div class="detail-item"><span>Difficulty in source</span><strong>${escapeHtml(difficulty)}</strong></div><div class="detail-item"><span>Movement category</span><strong>${escapeHtml(categoryLabel(exercise.category))}</strong></div><div class="detail-item"><span>Rest in catalog</span><strong>${exercise.defaultRestSec ? `${Math.floor(exercise.defaultRestSec / 60)}:${String(exercise.defaultRestSec % 60).padStart(2, '0')} min` : 'Not specified'}</strong></div></div>
    <div class="section-heading"><h2>Setup and technique</h2></div><section class="card">${technique}</section>
    <div class="section-heading"><h2>Breathing</h2></div><section class="card"><p class="no-margin">${escapeHtml(breathing)}</p></section>
    <div class="section-heading"><h2>Common mistakes</h2></div><section class="card"><p class="no-margin">Not documented for this exercise in the checked source. Ask qualified gym staff to demonstrate unfamiliar equipment; do not guess through discomfort.</p></section>
    <div class="section-heading"><h2>Safety and comfort</h2></div><section class="notice">Use a load and range you can control. Check equipment and band anchors before use. Stop if you feel pain or concerning symptoms; do not train through pain.</section>
    ${planTargets ? `<div class="section-heading"><h2>Starter plan target</h2></div><section class="card"><strong>${escapeHtml(planTargets.workout.name)}</strong><p class="card-subtitle">${planTargets.entry.durationMin ? `${planTargets.entry.durationMin} min · RPE ${planTargets.entry.rpe}` : `${planTargets.entry.sets} sets × ${planTargets.entry.min}–${planTargets.entry.max} reps · about ${planTargets.entry.rir} reps in reserve · rest ${planTargets.entry.rest} sec`}</p></section>` : ''}
    ${related.length ? `<div class="section-heading"><h2>Related substitutions</h2></div><section class="card"><p class="muted small">These share a catalog muscle group or source muscle tag; they are options to compare, not guaranteed one-to-one equivalents.</p><div class="exercise-list">${related.map(renderExerciseRow).join('')}</div></section>` : ''}
    <div class="section-heading"><h2>Your history</h2></div>${previous ? renderHistoryCard(previous.session, exercise.name) : '<div class="empty-state">No performance logged for this exercise yet.</div>'}`;
}

function renderLogger() {
  const session = state.activeSession;
  if (!session) return renderToday();
  const index = Math.min(
    Math.max(0, session.currentIndex ?? 0),
    Math.max(0, session.exercises.length - 1),
  );
  const entry = session.exercises[index];
  if (!entry)
    return `<div class="page-heading"><div><p class="eyebrow">Session</p><h1>${escapeHtml(workoutTitle(session.workoutId))}</h1></div></div><div class="empty-state">There are no exercises in this session.</div><button class="button primary full" data-action="finish-session">Finish session</button>`;
  const exercise = exerciseByName.get(entry.name);
  const completed = (session.logs ?? []).filter((log) => log.exerciseIndex === index);
  const totalDone = session.exercises.filter((item) => item.done || item.skipped).length;
  const percent = Math.round((totalDone / Math.max(session.exercises.length, 1)) * 100);
  const previous = latestPerformance(entry.name);
  const cardio = exercise?.category === 'CARDIO';
  const planText = cardio
    ? `${entry.durationMin ?? 20} min easy · RPE ${entry.rpe ?? 3}`
    : `${entry.sets} sets × ${entry.min}–${entry.max} reps · ${entry.rir} RIR · rest ${entry.rest} sec`;
  const recordedSets = completed
    .map(
      (log, setIndex) =>
        `<div class="set-entry"><span>${setIndex + 1}</span>${log.durationMin ? `<span>${log.durationMin} min</span><span>${log.distanceKm ? `${log.distanceKm} km` : '—'}</span><span>${log.rpe ? `RPE ${log.rpe}` : '—'}</span>` : `<span>${formatKg(log.weightKg)} kg</span><span>${log.reps} reps</span><span>${formatEffort(log)}</span>`}</div>`,
    )
    .join('');
  const previousSummary = previous
    ? previous.set.durationMin
      ? `${previous.set.durationMin} min${previous.set.distanceKm ? ` · ${previous.set.distanceKm} km` : ''} · ${prettyDate(previous.session.dateKey)}`
      : `${formatKg(previous.set.weightKg)} kg × ${previous.set.reps} reps · ${prettyDate(previous.session.dateKey)}`
    : 'No previous performance';
  return `<button class="button ghost small-button back-button" data-action="back-today">‹ Back to today</button>
    <div class="page-heading"><div><p class="eyebrow">${escapeHtml(workoutTitle(session.workoutId))} · ${index + 1} of ${session.exercises.length}</p><h1>Log workout</h1></div><span class="pill">Saved locally</span></div>
    <div class="workout-progress"><span style="width:${percent}%"></span></div>
    <div class="exercise-switcher">${session.exercises.map((item, step) => `<button class="exercise-step ${step === index ? 'current' : ''} ${item.done ? 'done' : ''}" data-action="go-exercise" data-index="${step}">${step + 1}. ${escapeHtml(item.name.split(' ').slice(0, 2).join(' '))}${item.skipped ? ' · skipped' : item.done ? ' · done' : ''}</button>`).join('')}</div>
    <section class="card today" style="margin-top:10px"><div class="card-row"><div><p class="eyebrow">${escapeHtml(equipmentLabel(exercise?.equipmentType))} · ${escapeHtml(muscleLabel(exercise?.muscleGroup))}</p><h2>${escapeHtml(entry.name)}</h2></div><button class="button ghost small-button" data-action="open-exercise" data-name="${escapeHtml(entry.name)}">Details</button></div><p class="card-subtitle">${escapeHtml(planText)}</p>${exercise?.notes ? `<p class="muted small">${escapeHtml(exercise.notes)}</p>` : ''}</section>
    <section class="card" style="margin-top:11px"><div class="card-row"><h3>Previous performance</h3><span class="muted small">${previous ? 'Most recent' : ''}</span></div><p class="card-subtitle">${escapeHtml(previousSummary)}</p></section>
    ${completed.length ? `<div class="section-heading"><h2>Logged sets</h2><span class="pill">${completed.length}</span></div><div class="set-list">${recordedSets}</div>` : ''}
    ${
      entry.skipped
        ? `<section class="notice" style="margin-top:12px">This exercise is skipped for this session.</section><div class="button-group"><button class="button secondary" data-action="unskip-exercise" data-index="${index}">Undo skip</button><button class="button primary" data-action="next-exercise">Next exercise</button></div>`
        : `<div class="section-heading"><h2>${cardio ? 'Log walk' : 'Add a set'}</h2></div>
      <form id="set-form" class="card stack">
        <div class="set-inputs">${cardio ? `<label class="field"><span class="field-label">Minutes</span><input class="input" name="durationMin" type="number" min="1" max="1440" step="1" inputmode="numeric" value="${entry.durationMin ?? 20}" required></label><label class="field"><span class="field-label">Distance km (optional)</span><input class="input" name="distanceKm" type="number" min="0.01" max="1000" step="0.01" inputmode="decimal" placeholder="—"></label><label class="field"><span class="field-label">Effort RPE (1–10)</span><input class="input" name="rpe" type="number" min="1" max="10" step="1" inputmode="numeric" value="${entry.rpe ?? 3}"></label>` : `<label class="field"><span class="field-label">Load kg</span><input class="input" name="weightKg" type="number" min="0" max="1000" step="0.5" inputmode="decimal" placeholder="0" required></label><label class="field"><span class="field-label">Reps</span><input class="input" name="reps" type="number" min="1" max="100" step="1" inputmode="numeric" value="${entry.min ?? 8}" required></label><label class="field"><span class="field-label">RIR (0–5)</span><input class="input" name="rir" type="number" min="0" max="5" step="1" inputmode="numeric" value="${entry.rir ?? 3}" required></label>`}</div>
        <label><span class="field-label">Set note (optional)</span><input class="input" name="setNote" maxlength="300" placeholder="How did it feel?"></label>
        <button class="button primary full" type="submit">Save ${cardio ? 'walk' : 'set'} on this device</button>
      </form>`
    }
    <div id="rest-timer" class="rest-timer" style="margin-top:11px"><div><span class="field-label">Rest timer</span><strong class="rest-clock" id="rest-clock">—</strong></div><div class="button-group"><button class="button secondary small-button" data-action="start-rest">${entry.rest ? `Start ${entry.rest}s` : 'Start timer'}</button><button class="button ghost small-button" data-action="add-rest" data-seconds="15">+15 sec</button></div></div>
    <label style="display:block;margin-top:12px"><span class="field-label">Workout note (optional)</span><textarea id="session-note" class="textarea" maxlength="1000" placeholder="General notes">${escapeHtml(session.notes ?? '')}</textarea></label>
    <div class="button-group"><button class="button secondary" data-action="skip-exercise" data-index="${index}">Skip exercise</button><button class="button secondary" data-action="move-exercise" data-index="${index}">Replace</button><button class="button primary" data-action="next-exercise">${index === session.exercises.length - 1 ? 'Finish workout' : 'Next'}</button></div>
    <div id="replace-panel" class="card" hidden style="margin-top:12px"><h3>Replace this exercise for this session</h3><p class="card-subtitle">This will not change your saved plan.</p><select id="replacement" class="select" aria-label="Replacement exercise">${exercises
      .filter((item) => (cardio ? item.category === 'CARDIO' : item.category !== 'CARDIO'))
      .map(
        (item) =>
          `<option value="${escapeHtml(item.name)}" ${item.name === entry.name ? 'selected' : ''}>${escapeHtml(item.name)} · ${escapeHtml(equipmentLabel(item.equipmentType))}</option>`,
      )
      .join(
        '',
      )}</select><button class="button secondary full" style="margin-top:9px" data-action="confirm-replacement" data-index="${index}">Use replacement</button></div>
    <button class="button ghost full" style="margin-top:20px" data-action="finish-session">Finish session now</button>`;
}

function renderProgress() {
  const sorted = state.sessions.slice().sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const totalSets = state.sessions.reduce(
    (sum, session) => sum + (session.logs ?? []).filter((log) => !log.durationMin).length,
    0,
  );
  const totalWalkMinutes = state.sessions.reduce(
    (sum, session) => sum + (session.logs ?? []).reduce((n, log) => n + (log.durationMin ?? 0), 0),
    0,
  );
  const bestByExercise = new Map();
  for (const session of state.sessions) {
    for (const log of session.logs ?? []) {
      if (log.weightKg === undefined) continue;
      const prior = bestByExercise.get(log.exerciseName);
      if (!prior || log.weightKg > prior.weightKg)
        bestByExercise.set(log.exerciseName, { ...log, dateKey: session.dateKey });
    }
  }
  const entries = state.bodyweightEntries.slice().sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="page-heading"><div><p class="eyebrow">Saved on this device</p><h1>Progress</h1><p class="muted no-margin">Your local workout history and bodyweight log.</p></div></div>
    <div class="metric-row"><div class="metric"><span>Finished workouts</span><strong>${state.sessions.length}</strong></div><div class="metric"><span>Strength sets</span><strong>${totalSets}</strong></div><div class="metric"><span>Walking minutes</span><strong>${totalWalkMinutes}</strong></div><div class="metric"><span>Exercise records</span><strong>${bestByExercise.size}</strong></div></div>
    <div class="section-heading"><h2>Bodyweight</h2></div><form id="bodyweight-form" class="card"><div class="set-inputs"><label class="field"><span class="field-label">Weight kg</span><input class="input" name="weightKg" type="number" inputmode="decimal" min="20" max="300" step="0.1" required></label><label class="field"><span class="field-label">Date</span><input class="input" name="date" type="date" value="${localDateKey()}" required></label><button class="button primary" type="submit">Save</button></div></form>
    ${
      entries.length
        ? `<div class="history-list" style="margin-top:10px">${entries
            .slice(0, 8)
            .map(
              (entry) =>
                `<div class="history-row card-row"><strong>${formatKg(entry.weightKg)} kg</strong><span class="muted small">${escapeHtml(prettyDate(entry.date))}</span><button class="button ghost small-button" data-action="delete-bodyweight" data-id="${escapeHtml(entry.id)}">Remove</button></div>`,
            )
            .join('')}</div>`
        : '<p class="muted small">No bodyweight entries yet.</p>'
    }
    <div class="section-heading"><h2>Best logged loads</h2></div>${
      bestByExercise.size
        ? `<div class="history-list">${[...bestByExercise.entries()]
            .sort((a, b) => b[1].weightKg - a[1].weightKg)
            .slice(0, 10)
            .map(
              ([name, record]) =>
                `<div class="history-row card-row"><div><strong>${escapeHtml(name)}</strong><p class="card-subtitle no-margin">${record.reps} reps · ${escapeHtml(prettyDate(record.dateKey))}</p></div><span class="pill">${formatKg(record.weightKg)} kg</span></div>`,
            )
            .join('')}</div>`
        : '<div class="empty-state">Log strength sets to build your records.</div>'
    }
    <div class="section-heading"><h2>Workout history</h2></div>${sorted.length ? `<div class="history-list">${sorted.map((session) => renderHistoryCard(session)).join('')}</div>` : '<div class="empty-state">Complete a workout and it will appear here.</div>'}`;
}

function renderHistoryCard(session, onlyExercise = null) {
  const logs = (session.logs ?? []).filter(
    (log) => !onlyExercise || log.exerciseName === onlyExercise,
  );
  if (!logs.length && onlyExercise)
    return '<div class="empty-state">No logged sets for this exercise yet.</div>';
  const exercisesInSession = [...new Set(logs.map((log) => log.exerciseName))];
  return `<article class="history-row"><div class="card-row"><div><h3>${escapeHtml(session.workoutName ?? workoutTitle(session.workoutId))}</h3><span class="muted small">${escapeHtml(prettyDate(session.dateKey))} · ${logs.length} logged ${logs.length === 1 ? 'set' : 'sets'}</span></div>${!onlyExercise ? `<button class="button ghost small-button" data-action="delete-session" data-id="${escapeHtml(session.id)}" aria-label="Delete workout">Delete</button>` : ''}</div>
    ${exercisesInSession
      .map((name) => {
        const count = logs.filter((log) => log.exerciseName === name).length;
        const example = logs.find((log) => log.exerciseName === name);
        const detail = example.durationMin
          ? `${example.durationMin} min${example.distanceKm ? ` · ${example.distanceKm} km` : ''}`
          : `${count} sets · best ${formatKg(Math.max(...logs.filter((log) => log.exerciseName === name).map((log) => log.weightKg ?? 0)))} kg`;
        return `<div class="history-exercise"><span>${escapeHtml(name)}</span><strong>${escapeHtml(detail)}</strong></div>`;
      })
      .join('')}
  </article>`;
}

function renderData() {
  const size = JSON.stringify(state).length;
  const sizeText =
    size > 1_000_000
      ? `${(size / 1_000_000).toFixed(1)} MB`
      : `${Math.max(1, Math.round(size / 1024))} KB`;
  const installHelp = isStandalone()
    ? 'GymCoach Local is installed as an app.'
    : 'On iPhone: open this page in Safari, tap Share, then Add to Home Screen.';
  const persistenceHelp =
    storagePersistence === 'granted'
      ? 'The browser granted persistent storage, but keep backups anyway.'
      : 'The browser cannot promise this storage will never be cleared. Export a JSON backup regularly.';
  return `<div class="page-heading"><div><p class="eyebrow">Private by design</p><h1>Data</h1><p class="muted no-margin">No account. No workout-data server. No AI or analytics requests.</p></div></div>
    <div class="notice good">Your workout, exercise history, and bodyweight records are saved in this browser’s IndexedDB on this device. They are not synced anywhere. If you clear website data or remove the app, restore from a backup.</div>
    <div class="section-heading"><h2>Install and storage</h2></div><section class="card stack"><p class="no-margin">${escapeHtml(installHelp)}</p><div class="storage-line"><span>Estimated saved data</span><strong>${sizeText}</strong></div><p class="muted small no-margin">${escapeHtml(persistenceHelp)}</p><button class="button secondary" data-action="request-persistent">Ask browser to preserve app data</button></section>
    <div class="section-heading"><h2>Backup and restore</h2></div><section class="card stack"><p class="card-subtitle no-margin">JSON includes your settings, schedule changes, bodyweight, workout history, and any active session. Store the file somewhere private. CSV is a spreadsheet-friendly copy of completed sets.</p><div class="backup-actions"><button class="button primary" data-action="export-json">Export JSON</button><button class="button secondary" data-action="export-csv">Export CSV</button></div><button class="button secondary full" data-action="pick-restore">Restore JSON backup</button><div class="notice">Restoring replaces the current data on this device. Export a backup first.</div></section>
    <div class="section-heading"><h2>AI and privacy</h2></div><section class="card"><p class="no-margin">This local PWA has no AI coach, account, API key, or analytics. It can be used without internet after the app files are installed and cached.</p><p class="muted small">The website host can see ordinary connection metadata when you first open or update the app, but workout and nutrition records are never sent to that host.</p></section>`;
}

function formatKg(value) {
  const number = Number(value ?? 0);
  return Number.isInteger(number) ? String(number) : number.toFixed(1).replace(/\.0$/, '');
}

function bindViewEvents() {
  document
    .querySelectorAll('[data-action]')
    .forEach((button) => button.addEventListener('click', handleAction));
  document.querySelectorAll('[data-filter]').forEach((button) =>
    button.addEventListener('click', () => {
      libraryFilter = button.dataset.filter;
      render();
    }),
  );
  const search = document.querySelector('#exercise-search');
  if (search)
    search.addEventListener('input', () => {
      libraryQuery = search.value;
      const cursor = search.selectionStart;
      const list = document.querySelector('#exercise-list');
      list.innerHTML =
        filterExercises().map(renderExerciseRow).join('') ||
        '<div class="empty-state">No exercises match. Try another search.</div>';
      list
        .querySelectorAll('[data-action="open-exercise"]')
        .forEach((button) => button.addEventListener('click', handleAction));
      const replacement = document.querySelector('#exercise-search');
      if (replacement) {
        replacement.focus();
        replacement.setSelectionRange(cursor, cursor);
      }
    });
  const setForm = document.querySelector('#set-form');
  if (setForm) setForm.addEventListener('submit', addSet);
  const bodyweightForm = document.querySelector('#bodyweight-form');
  if (bodyweightForm) bodyweightForm.addEventListener('submit', addBodyweight);
  const note = document.querySelector('#session-note');
  if (note)
    note.addEventListener('input', () => {
      if (state.activeSession) {
        state.activeSession.notes = note.value;
        persistState();
      }
    });
  const restoreInput = document.querySelector('#restore-file');
  if (restoreInput) restoreInput.onchange = restoreBackup;
  document
    .querySelectorAll('[data-close-dialog]')
    .forEach((button) =>
      button.addEventListener('click', () => document.querySelector('#move-dialog').close()),
    );
  const moveForm = document.querySelector('#move-form');
  if (moveForm) moveForm.addEventListener('submit', confirmMove);
}

async function handleAction(event) {
  const button = event.currentTarget;
  const action = button.dataset.action;
  if (action === 'resume-session') {
    currentView = 'logger';
    render();
    return;
  }
  if (action === 'discard-session') {
    if (
      window.confirm(
        'Discard this active workout? Its logged sets will be removed from this device.',
      )
    ) {
      state.activeSession = null;
      await persistState();
      render();
      showToast('Active workout discarded.');
    }
    return;
  }
  if (action === 'start-workout') {
    await startWorkout(button.dataset.workout, button.dataset.date);
    return;
  }
  if (action === 'move-workout') {
    openMoveDialog(button.dataset.date);
    return;
  }
  if (action === 'skip-workout') {
    const date = button.dataset.date;
    if (
      window.confirm(
        'Skip this workout for this date only? Your regular weekly plan will stay unchanged.',
      )
    ) {
      state.dateOverrides[date] = null;
      await persistState();
      render();
      showToast('Skipped for this week.');
    }
    return;
  }
  if (action === 'undo-override') {
    delete state.dateOverrides[button.dataset.date];
    await persistState();
    render();
    return;
  }
  if (action === 'back-home') {
    selectedExerciseName = null;
    currentView = 'today';
    render();
    return;
  }
  if (action === 'back-exercises') {
    selectedExerciseName = null;
    currentView = 'exercises';
    render();
    return;
  }
  if (action === 'back-today') {
    currentView = 'today';
    render();
    return;
  }
  if (action === 'open-exercise') {
    selectedExerciseName = button.dataset.name;
    currentView = 'exercises';
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (action === 'resume-session') {
    currentView = 'logger';
    render();
    return;
  }
  if (action === 'go-exercise') {
    state.activeSession.currentIndex = Number(button.dataset.index);
    await persistState();
    clearRestTimer();
    render();
    return;
  }
  if (action === 'skip-exercise') {
    state.activeSession.exercises[Number(button.dataset.index)].skipped = true;
    await moveToNextExercise(Number(button.dataset.index));
    return;
  }
  if (action === 'unskip-exercise') {
    state.activeSession.exercises[Number(button.dataset.index)].skipped = false;
    await persistState();
    render();
    return;
  }
  if (action === 'next-exercise') {
    const index = state.activeSession.currentIndex ?? 0;
    const entry = state.activeSession.exercises[index];
    const completed = state.activeSession.logs.filter((log) => log.exerciseIndex === index).length;
    if (
      entry &&
      completed === 0 &&
      !entry.skipped &&
      !window.confirm('No set has been logged for this exercise. Move on anyway?')
    )
      return;
    if (index >= state.activeSession.exercises.length - 1) {
      await finishSession();
      return;
    }
    await moveToNextExercise(index);
    return;
  }
  if (action === 'finish-session') {
    await finishSession();
    return;
  }
  if (action === 'start-rest') {
    const entry = state.activeSession?.exercises[state.activeSession.currentIndex ?? 0];
    beginRest(entry?.rest || 60);
    return;
  }
  if (action === 'add-rest') {
    const seconds = Number(button.dataset.seconds ?? 15);
    beginRest(seconds);
    return;
  }
  if (action === 'move-exercise') {
    const panel = document.querySelector('#replace-panel');
    panel.hidden = !panel.hidden;
    return;
  }
  if (action === 'confirm-replacement') {
    const selected = document.querySelector('#replacement')?.value;
    if (!selected) return;
    state.activeSession.exercises[Number(button.dataset.index)].name = selected;
    await persistState();
    render();
    showToast('Replaced for this workout only.');
    return;
  }
  if (action === 'delete-session') {
    if (window.confirm('Delete this workout from this device?')) {
      state.sessions = state.sessions.filter((session) => session.id !== button.dataset.id);
      await persistState();
      render();
      showToast('Workout deleted.');
    }
    return;
  }
  if (action === 'delete-bodyweight') {
    state.bodyweightEntries = state.bodyweightEntries.filter(
      (entry) => entry.id !== button.dataset.id,
    );
    await persistState();
    render();
    return;
  }
  if (action === 'export-json') {
    downloadJson();
    return;
  }
  if (action === 'export-csv') {
    downloadCsv();
    return;
  }
  if (action === 'pick-restore') {
    document.querySelector('#restore-file').click();
    return;
  }
  if (action === 'request-persistent') {
    await requestPersistenceAgain();
    return;
  }
}

async function startWorkout(workoutId, dateKey) {
  const workout = PLAN[workoutId];
  if (!workout) {
    showToast('That plan entry is unavailable.');
    return;
  }
  if (state.activeSession && !window.confirm('Replace the active workout? It will be discarded.'))
    return;
  state.activeSession = {
    id: newId(),
    workoutId,
    workoutName: workout.name,
    dateKey: dateKey || localDateKey(),
    startedAt: new Date().toISOString(),
    notes: '',
    currentIndex: 0,
    exercises: workout.exercises.map((entry) => ({ ...entry, done: false, skipped: false })),
    logs: [],
  };
  await persistState();
  currentView = 'logger';
  selectedExerciseName = null;
  render();
  window.scrollTo(0, 0);
}

async function addSet(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const session = state.activeSession;
  const index = session.currentIndex ?? 0;
  const entry = session.exercises[index];
  const exercise = exerciseByName.get(entry.name);
  if (exercise?.category === 'CARDIO') {
    const durationMin = Number(formData.get('durationMin'));
    const distanceText = String(formData.get('distanceKm') ?? '').trim();
    const distanceKm = distanceText ? Number(distanceText) : null;
    const rpeText = String(formData.get('rpe') ?? '').trim();
    const rpe = rpeText ? Number(rpeText) : null;
    if (
      !Number.isFinite(durationMin) ||
      durationMin < 1 ||
      durationMin > 1440 ||
      (distanceKm !== null && (!Number.isFinite(distanceKm) || distanceKm <= 0)) ||
      (rpe !== null && (rpe < 1 || rpe > 10))
    ) {
      showToast('Check the walk duration, distance, and RPE.');
      return;
    }
    session.logs.push({
      exerciseIndex: index,
      exerciseName: entry.name,
      durationMin,
      distanceKm,
      rpe,
      notes: String(formData.get('setNote') ?? '').trim(),
      completedAt: new Date().toISOString(),
    });
  } else {
    const weightKg = Number(formData.get('weightKg'));
    const reps = Number(formData.get('reps'));
    const rir = Number(formData.get('rir'));
    if (
      !Number.isFinite(weightKg) ||
      weightKg < 0 ||
      !Number.isInteger(reps) ||
      reps < 1 ||
      !Number.isInteger(rir) ||
      rir < 0 ||
      rir > 5
    ) {
      showToast('Enter a kg load, reps, and RIR from 0 to 5.');
      return;
    }
    session.logs.push({
      exerciseIndex: index,
      exerciseName: entry.name,
      weightKg,
      reps,
      rir,
      notes: String(formData.get('setNote') ?? '').trim(),
      completedAt: new Date().toISOString(),
    });
  }
  entry.done =
    session.logs.filter((log) => log.exerciseIndex === index).length >= (entry.sets ?? 1);
  await persistState();
  const rest = exercise?.category === 'CARDIO' ? 0 : entry.rest || 60;
  render();
  if (rest > 0) beginRest(rest);
  showToast('Set saved on this device.');
}

async function moveToNextExercise(index) {
  const next = state.activeSession.exercises.findIndex(
    (entry, position) => position > index && !entry.skipped && !entry.done,
  );
  if (next === -1) {
    const earlier = state.activeSession.exercises.findIndex(
      (entry) => !entry.skipped && !entry.done,
    );
    if (earlier === -1) {
      await finishSession();
      return;
    }
    state.activeSession.currentIndex = earlier;
  } else state.activeSession.currentIndex = next;
  clearRestTimer();
  await persistState();
  render();
}

async function finishSession() {
  const session = state.activeSession;
  if (!session) return;
  if (
    !session.logs.length &&
    !window.confirm('No sets were logged. Save this as a completed workout anyway?')
  )
    return;
  state.sessions.unshift({
    id: session.id,
    workoutId: session.workoutId,
    workoutName: session.workoutName,
    dateKey: session.dateKey,
    startedAt: session.startedAt,
    finishedAt: new Date().toISOString(),
    notes: session.notes ?? '',
    exercises: session.exercises,
    logs: session.logs,
  });
  state.activeSession = null;
  clearRestTimer();
  await persistState();
  currentView = 'today';
  render();
  window.scrollTo(0, 0);
  showToast('Workout saved on this device.');
}

function beginRest(seconds) {
  clearRestTimer();
  let remaining = Math.max(1, Number(seconds));
  const clock = document.querySelector('#rest-clock');
  const tick = () => {
    const element = document.querySelector('#rest-clock');
    if (element)
      element.textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
    if (remaining <= 0) {
      clearRestTimer();
      showToast('Rest is done. Take the next set when ready.');
      return;
    }
    remaining -= 1;
  };
  if (clock) tick();
  restTimerHandle = setInterval(tick, 1000);
}

function clearRestTimer() {
  if (restTimerHandle) clearInterval(restTimerHandle);
  restTimerHandle = null;
  const clock = document.querySelector('#rest-clock');
  if (clock) clock.textContent = '—';
}

function openMoveDialog(dateKey) {
  const workout = getScheduledWorkout(new Date(`${dateKey}T12:00:00`));
  if (!workout) {
    showToast('No workout to move on that date.');
    return;
  }
  moveDateFrom = dateKey;
  const target = document.querySelector('#move-target');
  const week = scheduledDates().filter((day) => day.dateKey !== dateKey);
  target.innerHTML = week
    .map(
      (day) =>
        `<option value="${day.dateKey}">${escapeHtml(DAY_NAMES[day.key])} · ${escapeHtml(dateLabel(day.date, { month: 'short', day: 'numeric' }))}${day.workout ? ` · ${escapeHtml(day.workout.name)} (swap)` : ''}</option>`,
    )
    .join('');
  document.querySelector('#move-description').textContent =
    `Move ${workout.name} from ${prettyDate(dateKey)}. If the destination already has a workout, they will swap days for this week only.`;
  document.querySelector('#move-dialog').showModal();
}

async function confirmMove(event) {
  event.preventDefault();
  if (!moveDateFrom) return;
  const to = document.querySelector('#move-target').value;
  const fromDate = new Date(`${moveDateFrom}T12:00:00`);
  const sourceId = getWorkoutIdForDate(fromDate);
  const targetDate = new Date(`${to}T12:00:00`);
  const targetId = getWorkoutIdForDate(targetDate);
  state.dateOverrides[moveDateFrom] = targetId || null;
  state.dateOverrides[to] = sourceId;
  await persistState();
  document.querySelector('#move-dialog').close();
  moveDateFrom = null;
  render();
  showToast('Moved for this week only; your regular schedule stays intact.');
}

async function addBodyweight(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const weightKg = Number(formData.get('weightKg'));
  const date = String(formData.get('date') ?? '');
  if (
    !Number.isFinite(weightKg) ||
    weightKg < 20 ||
    weightKg > 300 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    showToast('Enter a valid weight in kg and a date.');
    return;
  }
  state.bodyweightEntries.push({ id: newId(), weightKg, date });
  state.bodyweightEntries.sort((a, b) => a.date.localeCompare(b.date));
  state.profile.bodyweightKg = weightKg;
  await persistState();
  render();
  showToast('Bodyweight saved on this device.');
}

function downloadFile(filename, contents, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadJson() {
  const backup = {
    format: 'gymcoach-local-pwa',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  downloadFile(
    `gymcoach-local-backup-${localDateKey()}.json`,
    `${JSON.stringify(backup, null, 2)}\n`,
    'application/json',
  );
  showToast('Private JSON backup downloaded.');
}

function csvEscape(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function downloadCsv() {
  const rows = [
    [
      'session_date',
      'workout',
      'exercise',
      'set_number',
      'weight_kg',
      'reps',
      'rir',
      'duration_min',
      'distance_km',
      'rpe',
      'notes',
    ],
  ];
  for (const session of state.sessions) {
    const setCounts = new Map();
    for (const log of session.logs ?? []) {
      const number = (setCounts.get(log.exerciseName) ?? 0) + 1;
      setCounts.set(log.exerciseName, number);
      rows.push([
        session.dateKey,
        session.workoutName ?? workoutTitle(session.workoutId),
        log.exerciseName,
        number,
        log.weightKg ?? '',
        log.reps ?? '',
        log.rir ?? '',
        log.durationMin ?? '',
        log.distanceKm ?? '',
        log.rpe ?? '',
        log.notes ?? '',
      ]);
    }
  }
  const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\r\n');
  downloadFile(
    `gymcoach-local-history-${localDateKey()}.csv`,
    `\uFEFF${csv}\r\n`,
    'text/csv;charset=utf-8',
  );
  showToast('CSV workout history downloaded.');
}

async function restoreBackup(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  if (
    !window.confirm(`Restore ${file.name}? This replaces the data currently saved on this device.`)
  )
    return;
  try {
    const payload = JSON.parse(await file.text());
    if (
      payload?.format !== 'gymcoach-local-pwa' ||
      payload?.version !== 1 ||
      !payload.state ||
      !Array.isArray(payload.state.sessions) ||
      !Array.isArray(payload.state.bodyweightEntries)
    ) {
      throw new Error('This is not a supported GymCoach Local backup.');
    }
    state = reconcileState(payload.state);
    await persistState();
    selectedExerciseName = null;
    currentView = 'today';
    render();
    showToast('Backup restored on this device.');
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'Backup could not be restored.');
  }
}

async function requestPersistenceAgain() {
  await askForPersistentStorage();
  render();
  showToast(
    storagePersistence === 'granted'
      ? 'Browser persistence granted.'
      : 'Keep JSON backups; the browser may clear site data.',
  );
}

async function init() {
  try {
    const [exerciseResponse, bandResponse, mediaResponse] = await Promise.all([
      fetch('./data/exercises.json'),
      fetch('./data/band-exercises.json'),
      fetch('./data/exercise-media.json'),
    ]);
    if (!exerciseResponse.ok || !bandResponse.ok || !mediaResponse.ok)
      throw new Error('Offline exercise data could not be loaded.');
    const gymcoachCatalog = await exerciseResponse.json();
    const licensedBandCatalog = await bandResponse.json();
    exerciseMedia = await mediaResponse.json();
    exercises = [...gymcoachCatalog, ...licensedBandCatalog];
    exerciseByName = new Map(exercises.map((exercise) => [exercise.name, exercise]));
    db = await openDatabase();
    state = reconcileState(await readStoredState());
    await persistState();
    await askForPersistentStorage();
    setPrivacyStatus();
    if (state.activeSession) currentView = 'today';
    render();
    registerServiceWorker();
  } catch (error) {
    app.innerHTML = `<div class="page-heading"><div><p class="eyebrow">Private local app</p><h1>Could not open</h1></div></div><div class="notice critical">${escapeHtml(error instanceof Error ? error.message : 'The app files could not be opened.')}</div><p class="muted">Open this app from its HTTPS website or on localhost, not from a file preview. If you are installing it on iPhone, open the link in Safari.</p>`;
  }
}

function bindGlobalEvents() {
  document.querySelectorAll('.nav-item').forEach((button) =>
    button.addEventListener('click', () => {
      selectedExerciseName = null;
      if (state.activeSession && button.dataset.view !== 'logger') {
        currentView = button.dataset.view;
      } else currentView = button.dataset.view;
      render();
      window.scrollTo(0, 0);
    }),
  );
}

bindGlobalEvents();
init();
