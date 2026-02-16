import { type SQLiteDatabase } from 'expo-sqlite';
import { Exercise } from '@/types/models';

type ExerciseRow = {
  id: string;
  workout_id: string;
  name: string;
  position: number;
};

const mapExerciseRow = (row: ExerciseRow): Exercise => ({
  id: row.id,
  workoutId: row.workout_id,
  name: row.name,
});

export const exerciseRepository = {
  async listByWorkout(
    db: SQLiteDatabase,
    workoutId: string
  ): Promise<Exercise[]> {
    const rows = await db.getAllAsync<ExerciseRow>(
      'SELECT * FROM exercises WHERE workout_id = ? ORDER BY position ASC, rowid ASC;',
      [workoutId]
    );

    return rows.map(mapExerciseRow);
  },

  async create(
    db: SQLiteDatabase,
    exercise: Exercise,
    position: number
  ): Promise<void> {
    await db.runAsync(
      'INSERT INTO exercises (id, workout_id, name, position) VALUES (?, ?, ?, ?);',
      [exercise.id, exercise.workoutId, exercise.name, position]
    );
  },
};
