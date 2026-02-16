import { Link, useRouter } from 'expo-router';
import { View } from '@/components/general/Themed';
import CustomButton from '@/components/general/CustomButton';
import WorkoutListItem from '@/components/workouts/WorkoutListItem';
import { FlatList } from 'react-native';
import { useWorkouts } from '@/store/currentWorkoutStore';

export default function HomeScreen() {
  const router = useRouter();
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const workouts = useWorkouts((state) => state.workouts);
  const startWorkout = useWorkouts((state) => state.startWorkout);

  const onStartWorkout = () => {
    startWorkout();
    router.push('/workout/current');
  };

  return (
    <View
      style={{
        flex: 1,
        gap: 10,
        padding: 10,
        backgroundColor: 'transparent',
      }}
    >
      {currentWorkout ? (
        <Link href="/workout/current" asChild>
          <CustomButton title="Resume Workout" />
        </Link>
      ) : (
        <CustomButton onPress={onStartWorkout} title="Start New Workout" />
      )}

      <FlatList
        data={workouts}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => <WorkoutListItem workout={item} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
