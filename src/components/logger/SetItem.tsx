import { View, Text, TextInput } from '@/components/general/Themed';
import { ExerciseSet } from '@/types/models';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
// TODO: In newer version of GH, import the Reanimated version
// import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import CustomButton from '../general/CustomButton';

type SetItem = {
  index: number;
  set: ExerciseSet;
  onUpdateSet: (setId: string, values: { weight?: number; reps?: number }) => void;
  onDeleteSet: (setId: string) => void;
};

const parseOptionalNumber = (value: string) => {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export default function SetItem({
  index,
  set,
  onUpdateSet,
  onDeleteSet,
}: SetItem) {
  const [weight, setWeight] = useState(set.weight?.toString() || '');
  const [reps, setReps] = useState(set.reps?.toString() || '');

  useEffect(() => {
    setWeight(set.weight?.toString() || '');
    setReps(set.reps?.toString() || '');
  }, [set.weight, set.reps]);

  const handleWeightChange = () => {
    onUpdateSet(set.id, {
      weight: parseOptionalNumber(weight),
      reps: parseOptionalNumber(reps),
    });
  };

  const handleRepsChange = () => {
    onUpdateSet(set.id, {
      weight: parseOptionalNumber(weight),
      reps: parseOptionalNumber(reps),
    });
  };

  const renderRightActions = () => (
    <CustomButton
      onPress={() => onDeleteSet(set.id)}
      title="Delete"
      type="link"
      style={{ width: 'auto', padding: 5 }}
      color="crimson"
    />
  );

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <View style={styles.container}>
        <Text style={styles.setNumber}>{index + 1}</Text>

        <TextInput
          placeholder="50"
          value={weight}
          onChangeText={setWeight}
          style={styles.input}
          keyboardType="numeric"
          onBlur={handleWeightChange}
        />
        <TextInput
          placeholder="8"
          value={reps}
          onChangeText={setReps}
          style={styles.input}
          keyboardType="numeric"
          onBlur={handleRepsChange}
        />
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  setNumber: {
    marginRight: 'auto',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    width: 60,
    padding: 5,
    paddingVertical: 7,
    fontSize: 16,
    textAlign: 'center',
  },
});
