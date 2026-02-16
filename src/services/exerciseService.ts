import { ExerciseWithSets } from '@/types/models';
import { cleanSets, createSet, getSetTotalWeight } from '@/services/setService';

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const createExercise = (
  name: string,
  workoutId: string
): ExerciseWithSets => {
  const exerciseId = createId();
  const newExercise: ExerciseWithSets = {
    id: exerciseId,
    name,
    workoutId,
    sets: [createSet(exerciseId)],
  };

  return newExercise;
};

export const getExerciseTotalWeight = (exercise: ExerciseWithSets) => {
  return exercise.sets.reduce(
    (totalSetWeight, set) => totalSetWeight + getSetTotalWeight(set),
    0
  );
};

export const cleanExercise = (exercise: ExerciseWithSets) => {
  const sets = cleanSets(exercise.sets);

  if (sets.length === 0) {
    return null;
  }

  return {
    ...exercise,
    sets,
  };
};
