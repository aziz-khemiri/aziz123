import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import Slider from '@react-native-community/slider'; // ✅ Fixed import
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useTheme } from '@/context/ThemeContext';

export interface FormState {
  sex: string;
  age: string;
  height: string;
  weight: string;
  bmi: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal: 'weight_loss' | 'muscle_gain' | 'endurance';
  days: string;
  hypertension: 'Yes' | 'No';
  diabetes: 'Yes' | 'No';
}

interface PlanFormProps {
  values: FormState;
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  onSubmit: () => void;
}

export default function PlanForm({
  values,
  onChange,
  onSubmit,
}: PlanFormProps) {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});

  useEffect(() => {
    if (values.height && values.weight) {
      const height = parseFloat(values.height) / 100;
      const weight = parseFloat(values.weight);
      if (height > 0 && weight > 0) {
        const bmi = (weight / (height * height)).toFixed(1);
        onChange('bmi', bmi);
      }
    }
  }, [values.height, values.weight]);

  const validate = () => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    if (!values.age || isNaN(Number(values.age)) || Number(values.age) <= 0) {
      newErrors.age = 'Please enter a valid age';
    }
    if (
      !values.height ||
      isNaN(Number(values.height)) ||
      Number(values.height) <= 0
    ) {
      newErrors.height = 'Please enter a valid height';
    }
    if (
      !values.weight ||
      isNaN(Number(values.weight)) ||
      Number(values.weight) <= 0
    ) {
      newErrors.weight = 'Please enter a valid weight';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit();
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}>
        Basic Information
      </Text>

      <View style={styles.fieldRow}>
        <View style={styles.fieldItem}>
          <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>
            Gender
          </Text>
          <View style={styles.buttonGroup}>
            {['Male', 'Female'].map((gender) => (
              <Button
                key={gender}
                title={gender}
                onPress={() => onChange('sex', gender.toLowerCase())}
                type={
                  values.sex.toLowerCase() === gender.toLowerCase()
                    ? 'primary'
                    : 'outline'
                }
                style={styles.genderButton}
                textStyle={{ fontSize: 14 }}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.fieldRow}>
        <Input
          label="Age"
          value={values.age}
          onChangeText={(text) => onChange('age', text)}
          keyboardType="numeric"
          error={errors.age}
          style={styles.fieldItem}
        />
        <Input
          label="Height (cm)"
          value={values.height}
          onChangeText={(text) => onChange('height', text)}
          keyboardType="numeric"
          error={errors.height}
          style={styles.fieldItem}
        />
      </View>

      <View style={styles.fieldRow}>
        <Input
          label="Weight (kg)"
          value={values.weight}
          onChangeText={(text) => onChange('weight', text)}
          keyboardType="numeric"
          error={errors.weight}
          style={styles.fieldItem}
        />
        <View style={styles.fieldItem}>
          <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>
            BMI
          </Text>
          <View
            style={[
              styles.bmiContainer,
              {
                backgroundColor: isDark ? '#222' : '#f5f5f5',
                borderColor: isDark ? '#444' : '#ddd',
              },
            ]}
          >
            <Text style={[styles.bmiText, { color: isDark ? '#fff' : '#333' }]}>
              {values.bmi || '--'}
            </Text>
          </View>
        </View>
      </View>

      <Text
        style={[
          styles.sectionTitle,
          { color: isDark ? '#fff' : '#333', marginTop: 20 },
        ]}
      >
        Fitness Goals
      </Text>

      <Text
        style={[
          styles.label,
          { color: isDark ? '#ddd' : '#555', marginBottom: 8 },
        ]}
      >
        Experience Level
      </Text>
      <View style={styles.buttonGroup}>
        {[
          { value: 'beginner', label: 'Beginner' },
          { value: 'intermediate', label: 'Intermediate' },
          { value: 'advanced', label: 'Advanced' },
        ].map((level) => (
          <Button
            key={level.value}
            title={level.label}
            onPress={() => onChange('level', level.value)}
            type={values.level === level.value ? 'primary' : 'outline'}
            style={styles.goalButton}
            textStyle={{ fontSize: 14 }}
          />
        ))}
      </View>

      <Text
        style={[
          styles.label,
          { color: isDark ? '#ddd' : '#555', marginTop: 16, marginBottom: 8 },
        ]}
      >
        Primary Goal
      </Text>
      <View style={styles.buttonGroup}>
        {[
          { value: 'weight_loss', label: 'Weight Loss' },
          { value: 'muscle_gain', label: 'Muscle Gain' },
          { value: 'endurance', label: 'Endurance' },
        ].map((goal) => (
          <Button
            key={goal.value}
            title={goal.label}
            onPress={() => onChange('goal', goal.value)}
            type={values.goal === goal.value ? 'primary' : 'outline'}
            style={styles.goalButton}
            textStyle={{ fontSize: 14 }}
          />
        ))}
      </View>

      <Text
        style={[
          styles.label,
          { color: isDark ? '#ddd' : '#555', marginTop: 16, marginBottom: 8 },
        ]}
      >
        Days per week: {values.days}
      </Text>
      <Slider
        value={parseInt(values.days)}
        minimumValue={3}
        maximumValue={7}
        step={1}
        minimumTrackTintColor="#4C1D95"
        maximumTrackTintColor={isDark ? '#444' : '#ddd'}
        thumbTintColor="#4C1D95"
        onValueChange={(value) => onChange('days', String(value))}
        style={styles.slider}
      />

      <Text
        style={[
          styles.sectionTitle,
          { color: isDark ? '#fff' : '#333', marginTop: 20 },
        ]}
      >
        Health Conditions
      </Text>

      <View style={styles.fieldRow}>
        <View style={styles.fieldItem}>
          <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>
            Hypertension
          </Text>
          <View style={styles.buttonGroup}>
            {['Yes', 'No'].map((option) => (
              <Button
                key={option}
                title={option}
                onPress={() => onChange('hypertension', option)}
                type={values.hypertension === option ? 'primary' : 'outline'}
                style={styles.conditionButton}
                textStyle={{ fontSize: 14 }}
              />
            ))}
          </View>
        </View>

        <View style={styles.fieldItem}>
          <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>
            Diabetes
          </Text>
          <View style={styles.buttonGroup}>
            {['Yes', 'No'].map((option) => (
              <Button
                key={option}
                title={option}
                onPress={() => onChange('diabetes', option)}
                type={values.diabetes === option ? 'primary' : 'outline'}
                style={styles.conditionButton}
                textStyle={{ fontSize: 14 }}
              />
            ))}
          </View>
        </View>
      </View>

      <Button
        title="Generate Workout Plan"
        onPress={handleSubmit}
        fullWidth
        style={styles.submitButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  fieldItem: { flex: 1, marginHorizontal: 4 },
  label: { fontSize: 14, fontFamily: 'Inter-Medium', marginBottom: 6 },
  buttonGroup: { flexDirection: 'row', justifyContent: 'space-between' },
  genderButton: { flex: 1, marginHorizontal: 4 },
  goalButton: { flex: 1, marginHorizontal: 4 },
  conditionButton: { flex: 1, marginHorizontal: 4 },
  bmiContainer: {
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bmiText: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  slider: { height: 40, marginBottom: 16 },
  submitButton: { marginTop: 24, marginBottom: 40 },
});
