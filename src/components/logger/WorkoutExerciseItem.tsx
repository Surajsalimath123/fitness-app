import Card from '@/components/general/Card';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet } from 'react-native';
import SetItem from './SetItem';
import { ExerciseWithSets } from '@/types/models';
import CustomButton from '../general/CustomButton';

type WorkoutExerciseItemProps = {
  exercise: ExerciseWithSets;
  onAddSet: (exerciseId: string) => void;
  onUpdateSet: (setId: string, values: { weight?: number; reps?: number }) => void;
  onDeleteSet: (setId: string) => void;
};

export default function WorkoutExerciseItem({
  exercise,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
}: WorkoutExerciseItemProps) {
  const sets = exercise.sets;

  return (
    <Card title={exercise.name}>
      <View style={styles.header}>
        <Text style={styles.setNumber}>Set</Text>
        <Text style={styles.setInfo}>kg</Text>
        <Text style={styles.setInfo}>Reps</Text>
      </View>
      <View style={{ gap: 5 }}>
        {sets.map((item, index) => (
          <SetItem
            key={item.id}
            index={index}
            set={item}
            onUpdateSet={onUpdateSet}
            onDeleteSet={onDeleteSet}
          />
        ))}
      </View>
      <CustomButton
        onPress={() => onAddSet(exercise.id)}
        type="link"
        title="+ Add set"
        style={{ padding: 10, marginTop: 10 }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    marginVertical: 10,
    gap: 5,
  },
  setNumber: {
    marginRight: 'auto',
    fontWeight: 'bold',
  },
  setInfo: {
    width: 60,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
