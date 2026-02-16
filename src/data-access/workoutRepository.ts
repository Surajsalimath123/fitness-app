import { type SQLiteDatabase } from 'expo-sqlite';
import { ExerciseSet, ExerciseWithSets, Workout, WorkoutWithExercises } from '@/types/models';

type WorkoutRow = {
  id: string;
  created_at: string;
  finished_at: string | null;
};

type ExerciseRow = {
  id: string;
  workout_id: string;
  name: string;
  position: number;
};

type SetRow = {
  id: string;
  exercise_id: string;
  reps: number | null;
  weight: number | null;
  one_rm: number | null;
  position: number;
};

const mapWorkoutRow = (row: WorkoutRow): Workout => ({
  id: row.id,
  createdAt: new Date(row.created_at),
  finishedAt: row.finished_at ? new Date(row.finished_at) : null,
});

const mapSetRow = (row: SetRow): ExerciseSet => ({
  id: row.id,
  exerciseId: row.exercise_id,
  reps: row.reps ?? undefined,
  weight: row.weight ?? undefined,
  oneRM: row.one_rm ?? undefined,
});

const mapExerciseRow = (
  row: ExerciseRow,
  sets: ExerciseSet[]
): ExerciseWithSets => ({
  id: row.id,
  workoutId: row.workout_id,
  name: row.name,
  sets,
});

export const workoutRepository = {
  async list(db: SQLiteDatabase): Promise<Workout[]> {
    const rows = await db.getAllAsync<WorkoutRow>(
      'SELECT * FROM workouts ORDER BY created_at DESC;'
    );

    return rows.map(mapWorkoutRow);
  },

  async getById(
    db: SQLiteDatabase,
    workoutId: string
  ): Promise<WorkoutWithExercises | null> {
    const workoutRow = await db.getFirstAsync<WorkoutRow>(
      'SELECT * FROM workouts WHERE id = ? LIMIT 1;',
      [workoutId]
    );

    if (!workoutRow) {
      return null;
    }

    const exerciseRows = await db.getAllAsync<ExerciseRow>(
      'SELECT * FROM exercises WHERE workout_id = ? ORDER BY position ASC, rowid ASC;',
      [workoutId]
    );

    const exercises: ExerciseWithSets[] = [];

    for (const exerciseRow of exerciseRows) {
      const setRows = await db.getAllAsync<SetRow>(
        'SELECT * FROM exercise_sets WHERE exercise_id = ? ORDER BY position ASC, rowid ASC;',
        [exerciseRow.id]
      );

      exercises.push(mapExerciseRow(exerciseRow, setRows.map(mapSetRow)));
    }

    return {
      ...mapWorkoutRow(workoutRow),
      exercises,
    };
  },

  async listWithExercises(db: SQLiteDatabase): Promise<WorkoutWithExercises[]> {
    const workoutRows = await db.getAllAsync<WorkoutRow>(
      'SELECT * FROM workouts ORDER BY created_at DESC;'
    );

    const workouts: WorkoutWithExercises[] = [];

    for (const workoutRow of workoutRows) {
      const fullWorkout = await this.getById(db, workoutRow.id);

      if (fullWorkout) {
        workouts.push(fullWorkout);
      }
    }

    return workouts;
  },

  async create(db: SQLiteDatabase, workout: Workout): Promise<void> {
    await db.runAsync(
      'INSERT INTO workouts (id, created_at, finished_at) VALUES (?, ?, ?);',
      [
        workout.id,
        workout.createdAt.toISOString(),
        workout.finishedAt ? workout.finishedAt.toISOString() : null,
      ]
    );
  },

  async finish(
    db: SQLiteDatabase,
    workoutId: string,
    finishedAt: Date = new Date()
  ): Promise<void> {
    await db.runAsync('UPDATE workouts SET finished_at = ? WHERE id = ?;', [
      finishedAt.toISOString(),
      workoutId,
    ]);
  },
};
