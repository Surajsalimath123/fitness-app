import { type SQLiteDatabase } from 'expo-sqlite';
import { ExerciseSet, ExerciseWithSets, WorkoutWithExercises } from '@/types/models';
import { workoutRepository } from '@/data-access/workoutRepository';
import { exerciseRepository } from '@/data-access/exerciseRepository';
import { setRepository } from '@/data-access/setRepository';

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const createWorkoutDraft = (): WorkoutWithExercises => ({
  id: createId(),
  createdAt: new Date(),
  finishedAt: null,
  exercises: [],
});

export const createExerciseDraft = (
  workoutId: string,
  name: string
): ExerciseWithSets => ({
  id: createId(),
  workoutId,
  name,
  sets: [],
});

export const createSetDraft = (exerciseId: string): ExerciseSet => ({
  id: createId(),
  exerciseId,
});

export const persistWorkout = async (
  db: SQLiteDatabase,
  workout: WorkoutWithExercises
): Promise<void> => {
  await db.withTransactionAsync(async () => {
    await workoutRepository.create(db, workout);

    for (const [exerciseIndex, exercise] of workout.exercises.entries()) {
      await exerciseRepository.create(db, exercise, exerciseIndex);

      for (const [setIndex, set] of exercise.sets.entries()) {
        await setRepository.create(db, set, setIndex);
      }
    }
  });
};

export const finishWorkout = async (
  db: SQLiteDatabase,
  workoutId: string,
  finishedAt: Date = new Date()
): Promise<void> => {
  await workoutRepository.finish(db, workoutId, finishedAt);
};

export const listPersistedWorkouts = async (
  db: SQLiteDatabase
): Promise<WorkoutWithExercises[]> => {
  return workoutRepository.listWithExercises(db);
};
