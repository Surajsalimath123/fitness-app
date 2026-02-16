import { getDB } from '@/db';
import { DbExerciseSet } from '@/types/db';
import { ExerciseSet } from '@/types/models';

const parseSet = (set: DbExerciseSet): ExerciseSet => {
  return {
    id: set.id,
    exerciseId: set.exercise_id,
    reps: set.reps ?? undefined,
    weight: set.weight ?? undefined,
    oneRM: set.one_rm ?? undefined,
  };
};

export const saveSet = async (set: ExerciseSet) => {
  try {
    const db = await getDB();
    await db.runAsync(
      'INSERT OR REPLACE INTO exercise_sets (id, exercise_id, reps, weight, one_rm) VALUES (?, ?, ?, ?, ?);',
      set.id,
      set.exerciseId,
      set.reps ?? null,
      set.weight ?? null,
      set.oneRM ?? null
    );
  } catch (error) {
    console.error(error);
  }
};

export const getSets = async (exerciseId: string): Promise<ExerciseSet[]> => {
  try {
    const db = await getDB();
    const result = await db.getAllAsync<DbExerciseSet>(
      'SELECT * FROM exercise_sets WHERE exercise_id = ?;',
      exerciseId
    );

    return result.map(parseSet);
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const deleteSet = async (id: string) => {
  try {
    const db = await getDB();
    await db.runAsync('DELETE FROM exercise_sets WHERE id = ?;', id);
  } catch (error) {
    console.error(error);
  }
};
