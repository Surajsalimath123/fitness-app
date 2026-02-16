import { ExerciseSet } from '@/types/models';

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const createSet = (exerciseId: string): ExerciseSet => {
  const newSet: ExerciseSet = {
    id: createId(),
    exerciseId,
  };

  return newSet;
};

export const calculateOneRM = (weight?: number, reps?: number) => {
  if (!weight || !reps || reps <= 0 || reps >= 37) {
    return undefined;
  }

  return (weight * 36) / (37 - reps);
};

export const getBestSet = (sets: ExerciseSet[]) => {
  return sets.reduce((bestSet: ExerciseSet | null, set) => {
    return (set?.oneRM || 0) > (bestSet?.oneRM || 0) ? set : bestSet;
  }, null);
};

const isSetComplete = (set: ExerciseSet) => {
  return !!set.reps && set.reps > 0;
};

export const cleanSets = (sets: ExerciseSet[]) => {
  const completeSets = sets.filter((set) => isSetComplete(set));
  return completeSets;
};

export const updateSet = (
  set: ExerciseSet,
  updatedFields: Pick<ExerciseSet, 'reps' | 'weight'>
) => {
  const updatedSet = { ...set };

  if (updatedFields.reps !== undefined) {
    updatedSet.reps = updatedFields.reps;
  }

  if (updatedFields.weight !== undefined) {
    updatedSet.weight = updatedFields.weight;
  }

  updatedSet.oneRM = calculateOneRM(updatedSet.weight, updatedSet.reps);

  return updatedSet;
};

export const getSetTotalWeight = (set: ExerciseSet) => {
  return (set.weight || 0) * (set.reps || 0);
};