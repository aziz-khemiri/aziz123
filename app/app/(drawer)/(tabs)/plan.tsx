import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/store';
import { useTheme } from '@/context/ThemeContext';
import {
  getWorkoutPlan,
  generateWorkoutPlan,
  saveWorkoutPlan,
} from '@/services/health';
import Header from '@/components/ui/Header';
import Button from '@/components/ui/Button';
import WorkoutCard, { Exercise } from '@/components/plan/WorkoutCard';
import PlanForm, { FormState } from '@/components/plan/PlanForm';
import { Share, XCircle, Dumbbell } from 'lucide-react-native';

export default function PlanScreen() {
  const router = useRouter();
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const { user } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  // Initial form state based on user profile
  const initialFormState: FormState = {
    sex: user?.gender?.toLowerCase() || 'male',
    age: user?.age?.toString() || '',
    height: user?.height?.toString() || '',
    weight: user?.weight?.toString() || '',
    bmi: '',
    level: 'beginner',
    goal: 'endurance',
    days: '5',
    hypertension: 'No',
    diabetes: 'No',
  };

  const [formData, setFormData] = useState<FormState>(initialFormState);

  // Load workout plan
  useEffect(() => {
    if (user?._id) {
      getWorkoutPlan(user._id)
        .then((data) => {
          if (data && data.weekly_plan) {
            setPlan(data);
            setShowForm(false);
          } else {
            setShowForm(true);
          }
        })
        .catch((error) => {
          console.error('Error loading workout plan:', error);
          setShowForm(true);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
      setShowForm(true);
    }
  }, [user?._id]);

  // Handle form field changes
  const handleFormChange = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Generate new workout plan
  const handleGeneratePlan = async () => {
    if (!user?._id) return;

    setFormLoading(true);

    try {
      // Prepare data for AI service
      const planData = {
        sex: formData.sex,
        age: parseInt(formData.age),
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        level: formData.level,
        goal: formData.goal,
        target_weight:
          formData.goal === 'weight_loss'
            ? parseFloat(formData.weight) - 5
            : parseFloat(formData.weight) + 5,
        days_per_week: parseInt(formData.days),
        bmi: formData.bmi ? parseFloat(formData.bmi) : undefined,
        hypertension: formData.hypertension,
        diabetes: formData.diabetes,
        userId: user._id,
      };

      // Generate plan with AI service
      const generatedPlan = await generateWorkoutPlan(planData);

      // Save the plan to backend
      await saveWorkoutPlan(user._id, generatedPlan);

      setPlan(generatedPlan);
      setShowForm(false);
    } catch (error) {
      console.error('Error generating workout plan:', error);
      // Show error message
    } finally {
      setFormLoading(false);
    }
  };

  // View workout details
  const handleViewWorkout = (day: string) => {
    if (plan?.weekly_plan?.[day]) {
      setSelectedDay(day);
      setExercises(plan.weekly_plan[day]);
    }
  };

  // Share workout plan
  const handleSharePlan = async () => {
    try {
      const message = `My Workout Plan:\n\n${Object.entries(plan.weekly_plan)
        .map(([day, exercises]: [string, any]) => {
          return `${day}:\n${exercises
            .map(
              (ex: Exercise) =>
                `• ${ex.exercise} - ${ex.sets}×${ex.reps} @ ${ex.weight}kg`
            )
            .join('\n')}`;
        })
        .join('\n\n')}`;

      await Share.share({
        message,
        title: 'My Health App Workout Plan',
      });
    } catch (error) {
      console.error('Error sharing plan:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: isDark ? '#111' : '#f5f5f5' },
        ]}
      >
        <Header title="Workout Plan" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4C1D95" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDark ? '#111' : '#f5f5f5' },
      ]}
    >
      <Header
        title="Workout Plan"
        rightComponent={
          plan && !showForm ? (
            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleSharePlan}
            >
              <Share size={20} color={isDark ? '#fff' : '#333'} />
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {showForm ? (
          <PlanForm
            values={formData}
            onChange={handleFormChange}
            onSubmit={handleGeneratePlan}
            onClose={() => setShowForm(false)} 
          />
        ) : (
          <>
            {/* Plan Info */}
            <View style={styles.infoContainer}>
              <View
                style={[
                  styles.infoCard,
                  { backgroundColor: isDark ? '#222' : '#fff' },
                  { borderColor: isDark ? '#333' : '#eee' },
                ]}
              >
                <Text
                  style={[
                    styles.infoTitle,
                    { color: isDark ? '#fff' : '#333' },
                  ]}
                >
                  Current Workout Plan
                </Text>

                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text
                      style={[
                        styles.infoLabel,
                        { color: isDark ? '#bbb' : '#666' },
                      ]}
                    >
                      Goal
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        { color: isDark ? '#fff' : '#333' },
                      ]}
                    >
                      {plan?.goal || 'General Fitness'}
                    </Text>
                  </View>

                  <View style={styles.infoItem}>
                    <Text
                      style={[
                        styles.infoLabel,
                        { color: isDark ? '#bbb' : '#666' },
                      ]}
                    >
                      Days/Week
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        { color: isDark ? '#fff' : '#333' },
                      ]}
                    >
                      {Object.keys(plan?.weekly_plan || {}).length}
                    </Text>
                  </View>
                </View>

                <Button
                  title="Create New Plan"
                  onPress={() => setShowForm(true)}
                  type="outline"
                  style={styles.newPlanButton}
                />
              </View>
            </View>

            {/* Workout Days */}
            <Text
              style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}
            >
              Weekly Schedule
            </Text>

            {plan?.weekly_plan && (
              <View style={styles.weekContainer}>
                {Object.entries(plan.weekly_plan).map(
                  ([day, dayExercises]: [string, any]) => (
                    <WorkoutCard
                      key={day}
                      day={day}
                      exercises={dayExercises}
                      isToday={day === today}
                      onPress={() => handleViewWorkout(day)}
                    />
                  )
                )}
              </View>
            )}

            {/* Recommendations */}
            {plan?.recommendation && (
              <View
                style={[
                  styles.recommendationsCard,
                  { backgroundColor: isDark ? '#222' : '#fff' },
                  { borderColor: isDark ? '#333' : '#eee' },
                ]}
              >
                <Text
                  style={[
                    styles.recommendationsTitle,
                    { color: isDark ? '#fff' : '#333' },
                  ]}
                >
                  Recommendations
                </Text>
                <Text
                  style={[
                    styles.recommendationsText,
                    { color: isDark ? '#bbb' : '#666' },
                  ]}
                >
                  {plan.recommendation}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Workout Details Modal */}
      <Modal
        visible={!!selectedDay}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedDay(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? '#222' : '#fff' },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <Dumbbell size={20} color="#4C1D95" />
                <Text
                  style={[
                    styles.modalTitle,
                    { color: isDark ? '#fff' : '#333' },
                  ]}
                >
                  {selectedDay} Workout
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedDay(null)}
                style={styles.closeButton}
              >
                <XCircle size={24} color={isDark ? '#bbb' : '#666'} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.exerciseList}>
              {exercises.map((exercise, index) => (
                <View
                  key={index}
                  style={[
                    styles.exerciseItem,
                    {
                      backgroundColor: isDark ? '#333' : '#f5f5f5',
                      borderColor: isDark ? '#444' : '#eee',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.exerciseName,
                      { color: isDark ? '#fff' : '#333' },
                    ]}
                  >
                    {exercise.exercise}
                  </Text>
                  <View style={styles.exerciseDetails}>
                    <View style={styles.detailItem}>
                      <Text
                        style={[
                          styles.detailLabel,
                          { color: isDark ? '#bbb' : '#666' },
                        ]}
                      >
                        Sets
                      </Text>
                      <Text
                        style={[
                          styles.detailValue,
                          { color: isDark ? '#fff' : '#333' },
                        ]}
                      >
                        {exercise.sets}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text
                        style={[
                          styles.detailLabel,
                          { color: isDark ? '#bbb' : '#666' },
                        ]}
                      >
                        Reps
                      </Text>
                      <Text
                        style={[
                          styles.detailValue,
                          { color: isDark ? '#fff' : '#333' },
                        ]}
                      >
                        {exercise.reps}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text
                        style={[
                          styles.detailLabel,
                          { color: isDark ? '#bbb' : '#666' },
                        ]}
                      >
                        Weight
                      </Text>
                      <Text
                        style={[
                          styles.detailValue,
                          { color: isDark ? '#fff' : '#333' },
                        ]}
                      >
                        {exercise.weight} kg
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>

            <Button
              title="Close"
              onPress={() => setSelectedDay(null)}
              type="outline"
              style={styles.closeModalButton}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  shareButton: {
    padding: 8,
  },
  infoContainer: {
    marginBottom: 24,
  },
  infoCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  infoItem: {
    width: '48%',
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  newPlanButton: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  weekContainer: {
    marginBottom: 24,
  },
  recommendationsCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  recommendationsText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 8,
  },
  closeButton: {
    padding: 4,
  },
  exerciseList: {
    maxHeight: '70%',
  },
  exerciseItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 12,
  },
  exerciseDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  closeModalButton: {
    marginTop: 16,
  },
});
