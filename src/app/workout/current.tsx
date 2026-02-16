import WorkoutExerciseItem from '@/components/logger/WorkoutExerciseItem';
import { FlatList, KeyboardAvoidingView, Platform } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';
import { Redirect, Stack, useRouter } from 'expo-router';
import CustomButton from '@/components/general/CustomButton';
import WorkoutHeader from '@/components/logger/WorkoutHeader';
import SelectExerciseModal from '@/components/logger/SelectExerciseModal';
import { useWorkouts } from '@/store/currentWorkoutStore';
import { persistWorkout } from '@/business/workoutManager';
import { getDB } from '@/db';

export default function CurrentWorkoutScreen() {
  const headerHeight = useHeaderHeight();
  const router = useRouter();

  const workout = useWorkouts((state) => state.currentWorkout);
  const finishWorkout = useWorkouts((state) => state.finishWorkout);
  const addExercise = useWorkouts((state) => state.addExercise);
  const addSet = useWorkouts((state) => state.addSet);
  const updateSet = useWorkouts((state) => state.updateSet);
  const deleteSet = useWorkouts((state) => state.deleteSet);

  const handleFinishWorkout = async () => {
    finishWorkout();
    const finishedWorkout = useWorkouts.getState().workouts[0];

    if (finishedWorkout) {
      try {
        const db = await getDB();
        await persistWorkout(db, finishedWorkout);
      } catch (error) {
        console.warn('Failed to persist workout to local DB', error);
      }
    }

    router.back();
  };

  if (!workout) {
    return <Redirect href="/" />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <CustomButton
              onPress={() => {
                void handleFinishWorkout();
              }}
              title="Finish"
              style={{ padding: 7, paddingHorizontal: 15, width: 'auto' }}
            />
          ),
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={headerHeight}
      >
        <FlatList
          data={workout.exercises}
          contentContainerStyle={{ gap: 10, padding: 10 }}
          renderItem={({ item }) => (
            <WorkoutExerciseItem
              exercise={item}
              onAddSet={addSet}
              onUpdateSet={updateSet}
              onDeleteSet={deleteSet}
            />
          )}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<WorkoutHeader createdAt={workout.createdAt} />}
          ListFooterComponent={
            <SelectExerciseModal onSelectExercise={(name) => addExercise(name)} />
          }
        />
      </KeyboardAvoidingView>
    </>
  );
}
