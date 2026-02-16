# RNM-Fitness – App Architecture & Study Notes

## 1) App Goal
A local-first fitness logging app where workout data is:
- managed in app state (Zustand)
- persisted to SQLite (Expo SQLite)
- restored on app launch

---

## 2) Tech Stack
- Expo + React Native + Expo Router
- Zustand + Immer
- Expo SQLite
- TypeScript

---

## 3) High-Level Layers

### Presentation Layer
- Screens in `src/app/*`
- Reusable components in `src/components/*`

### State Layer
- Global store in `src/store/currentWorkoutStore.ts`
- Handles current workout + history + user actions

### Business/Service Layer
- Domain logic in `src/services/*`
- Persistence orchestration in `src/business/workoutManager.ts`

### Data Access Layer
- Repositories in `src/data-access/*Repository.ts`
- SQL row mapping and table-level data operations

### Data Source
- SQLite DB setup + migrations in `src/db/index.ts`
- DB schema in `src/db/schema.ts`
- Direct helper modules in:
  - `src/db/workouts.ts`
  - `src/db/exercises.ts`
  - `src/db/sets.ts`

---

## 4) Database Schema (Current)
Defined in `src/db/schema.ts`:
- `workouts`
- `exercises`
- `exercise_sets`

Relations:
- `exercises.workout_id -> workouts.id`
- `exercise_sets.exercise_id -> exercises.id`

---

## 5) Main App Data Types

### App-layer models (`src/types/models.ts`)
- `Workout`
- `Exercise`
- `ExerciseSet`
- `WorkoutWithExercises`
- `ExerciseWithSets`

### DB-layer models (`src/types/db.ts`)
- `DbWorkout`
- `DbExercise`
- `DbExerciseSet`

Key difference:
- App models use `camelCase` and `Date`
- DB models use `snake_case` and serialized values (e.g., strings)

---

## 6) Boot / Hydration Flow
1. Root layout mounts SQLite provider (`src/app/_layout.tsx`)
2. DB migration runs through `migrateDbIfNeeded`
3. Store action `loadWorkouts()` runs on launch
4. Store loads:
   - finished workouts
   - current unfinished workout

---

## 7) Core Store Actions (currentWorkoutStore)
- `loadWorkouts`
- `startWorkout`
- `finishWorkout`
- `addExercise`
- `addSet`
- `updateSet`
- `deleteSet`
- `resetCurrentWorkout`

Behavior details:
- `finishWorkout` cleans draft and moves it to history
- `deleteSet` removes empty exercises and syncs DB deletions

---

## 8) Persistence Flow (Important)

### Finish workout
- UI press Finish (`src/app/workout/current.tsx`)
- Store finishes workout
- Business layer persists full graph (workout -> exercises -> sets)

### Reload app
- Launch hydration restores:
  - current unfinished workout
  - finished workout history

---

## 9) Task Milestones Completed

### Task 9 – Setup SQLite
- DB connection and migration setup
- DB model types
- Root provider wiring

### Task 10 – Workouts DB
- Save/get current/get finished workouts helpers
- Store launch loading

### Task 11 – Exercises DB
- `saveExercise`, `getExercises`, `deleteExercise`
- Workout service integration

### Task 12 – Sets DB
- `saveSet`, `getSets`, `deleteSet`
- Fetch sets for each exercise during workout loading

---

## 10) Important Practical Notes
- Keep schema naming consistent (`exercise_sets` is used in this project)
- Avoid nested transactions between `getDB()` and migration path
- Drizzle Studio plugin can be unstable depending on environment/version; app persistence still works without it

---

## 11) Suggested Study Path
1. `src/types/models.ts`
2. `src/db/schema.ts`
3. `src/db/index.ts`
4. `src/store/currentWorkoutStore.ts`
5. `src/services/workoutService.ts`
6. `src/business/workoutManager.ts`
7. `src/data-access/workoutRepository.ts`
8. UI screens under `src/app/`

---

## 12) Self-Check Questions
- Can you trace Finish button -> SQLite writes?
- Why do we separate app types vs DB types?
- Why does launch hydration load both current and finished workouts?
- What happens when deleting the last set from an exercise?
- Why should DB migration own transaction boundaries?
