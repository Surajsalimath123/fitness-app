import { type SQLiteDatabase } from 'expo-sqlite';
import { ExerciseSet } from '@/types/models';

type SetRow = {
  id: string;
  exercise_id: string;
  reps: number | null;
  weight: number | null;
  one_rm: number | null;
  position: number;
};

const mapSetRow = (row: SetRow): ExerciseSet => ({
  id: row.id,
  exerciseId: row.exercise_id,
  reps: row.reps ?? undefined,
  weight: row.weight ?? undefined,
  oneRM: row.one_rm ?? undefined,
});

export const setRepository = {
  async listByExercise(
    db: SQLiteDatabase,
    exerciseId: string
  ): Promise<ExerciseSet[]> {
    const rows = await db.getAllAsync<SetRow>(
      'SELECT * FROM exercise_sets WHERE exercise_id = ? ORDER BY position ASC, rowid ASC;',
      [exerciseId]
    );

    return rows.map(mapSetRow);
  },

  async create(db: SQLiteDatabase, set: ExerciseSet, position: number): Promise<void> {
    await db.runAsync(
      'INSERT INTO exercise_sets (id, exercise_id, reps, weight, one_rm, position) VALUES (?, ?, ?, ?, ?, ?);',
      [
        set.id,
        set.exerciseId,
        set.reps ?? null,
        set.weight ?? null,
        set.oneRM ?? null,
        position,
      ]
    );
  },
};
