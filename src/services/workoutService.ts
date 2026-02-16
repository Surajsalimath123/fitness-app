import { Workout, WorkoutWithExercises } from '@/types/models';
import { cleanExercise, getExerciseTotalWeight } from '@/services/exerciseService';
import { getExercises } from '@/db/exercises';
import { getSets } from '@/db/sets';
import { getCurrentWorkout, getWorkouts } from '@/db/workouts';
import { getDB } from '@/db';
import { workoutRepository } from '@/data-access/workoutRepository';

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const newWorkout = (): WorkoutWithExercises => {
  const workout: WorkoutWithExercises = {
    id: createId(),
    createdAt: new Date(),
    finishedAt: null,
    exercises: [],
  };

  return workout;
};

export const finishWorkout = (
  workout: WorkoutWithExercises
): WorkoutWithExercises => {
  const cleanedWorkout = cleanupWorkout(workout);

  return {
    ...cleanedWorkout,
    finishedAt: new Date(),
  };
};

export const cleanupWorkout = (workout: WorkoutWithExercises) => {
  const cleanedExercises = workout.exercises
    .map(cleanExercise)
    .filter((exercise): exercise is NonNullable<typeof exercise> => !!exercise);

  return {
    ...workout,
    exercises: cleanedExercises,
  };
};

export const getWorkoutTotalWeight = (workout: WorkoutWithExercises) => {
  return workout.exercises.reduce(
    (total, exercise) => total + getExerciseTotalWeight(exercise),
    0
  );
};

export const fetchWorkoutExercises = async (
  workout: Workout
): Promise<WorkoutWithExercises> => {
  const exercises = await getExercises(workout.id);
  const exercisesWithSets = await Promise.all(
    exercises.map(async (exercise) => ({
      ...exercise,
      sets: await getSets(exercise.id),
    }))
  );

  return {
    ...workout,
    exercises: exercisesWithSets,
  };
};

export const getCurrentWorkoutWithExercises =
  async (): Promise<WorkoutWithExercises | null> => {
    const workout = await getCurrentWorkout();

    if (!workout) {
      return null;
    }

    try {
      const workoutWithExercises = await fetchWorkoutExercises(workout);
      const db = await getDB();
      const workoutWithSets = await workoutRepository.getById(db, workout.id);

      return workoutWithSets ?? workoutWithExercises;
    } catch (error) {
      console.error(error);
      return { ...workout, exercises: [] };
    }
  };

export const getWorkoutsWithExercises = async (): Promise<WorkoutWithExercises[]> => {
  const workouts = await getWorkouts();

  if (workouts.length === 0) {
    return [];
  }

  try {
    const db = await getDB();

    return Promise.all(
      workouts.map(async (workout) => {
        const workoutWithExercises = await fetchWorkoutExercises(workout);
        const workoutWithSets = await workoutRepository.getById(db, workout.id);

        return workoutWithSets ?? workoutWithExercises;
      })
    );
  } catch (error) {
    console.error(error);
    return workouts.map((workout) => ({ ...workout, exercises: [] }));
  }
};
