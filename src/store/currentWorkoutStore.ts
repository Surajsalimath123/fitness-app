import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { WorkoutWithExercises } from '@/types/models';
import { deleteExercise as deleteExerciseDb } from '@/db/exercises';
import { deleteSet as deleteSetDb } from '@/db/sets';
import { createExercise } from '@/services/exerciseService';
import {
  finishWorkout as finishWorkoutService,
  getCurrentWorkoutWithExercises,
  getWorkoutsWithExercises,
  newWorkout,
} from '@/services/workoutService';
import { createSet, updateSet as updateSetService } from '@/services/setService';

type CurrentWorkoutState = {
  workouts: WorkoutWithExercises[];
  currentWorkout: WorkoutWithExercises | null;
  loadWorkouts: () => Promise<void>;
  hydrateWorkouts: (workouts: WorkoutWithExercises[]) => void;
  startWorkout: () => void;
  finishWorkout: () => void;
  addExercise: (name: string) => void;
  addSet: (exerciseId: string) => void;
  updateSet: (setId: string, values: { weight?: number; reps?: number }) => void;
  deleteSet: (setId: string) => void;
  resetCurrentWorkout: () => void;
};

export const useWorkouts = create<CurrentWorkoutState>()(
  immer((set) => ({
    workouts: [],
    currentWorkout: null,

    loadWorkouts: async () => {
      const [workouts, currentWorkout] = await Promise.all([
        getWorkoutsWithExercises(),
        getCurrentWorkoutWithExercises(),
      ]);

      set((state) => {
        state.workouts = workouts;
        state.currentWorkout = currentWorkout;
      });
    },

    hydrateWorkouts: (workouts) => {
      set((state) => {
        state.workouts = workouts;
      });
    },

    startWorkout: () => {
      set((state) => {
        state.currentWorkout = newWorkout();
      });
    },

    finishWorkout: () => {
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }

        const finishedWorkout = finishWorkoutService(state.currentWorkout);
        state.currentWorkout = null;
        state.workouts.unshift(finishedWorkout);
      });
    },

    addExercise: (name: string) => {
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }

        const exercise = createExercise(name, state.currentWorkout.id);
        state.currentWorkout.exercises.push(exercise);
      });
    },

    addSet: (exerciseId: string) => {
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }

        const exercise = state.currentWorkout.exercises.find(
          (item) => item.id === exerciseId
        );

        if (!exercise) {
          return;
        }

        exercise.sets.push(createSet(exerciseId));
      });
    },

    updateSet: (setId, values) => {
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }

        const exercise = state.currentWorkout.exercises.find(
          (item) => item.sets.some((set) => set.id === setId)
        );

        if (!exercise) {
          return;
        }

        const setIndex = exercise.sets.findIndex((set) => set.id === setId);

        if (setIndex === -1) {
          return;
        }

        exercise.sets[setIndex] = updateSetService(exercise.sets[setIndex], values);
      });
    },

    deleteSet: (setId) => {
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }

        const exercise = state.currentWorkout.exercises.find((item) =>
          item.sets.some((set) => set.id === setId)
        );

        if (!exercise) {
          return;
        }

        exercise.sets = exercise.sets.filter((set) => set.id !== setId);
        void deleteSetDb(setId);

        if (exercise.sets.length === 0) {
          state.currentWorkout.exercises = state.currentWorkout.exercises.filter(
            (item) => item.id !== exercise.id
          );
          void deleteExerciseDb(exercise.id);
        }
      });
    },

    resetCurrentWorkout: () => {
      set((state) => {
        state.currentWorkout = null;
      });
    },
  }))
);

export const useCurrentWorkoutStore = useWorkouts;
