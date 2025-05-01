import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Heart, Thermometer } from 'lucide-react-native';
import Header from '@/components/ui/Header';
import CircularProgress from '@/components/stats/CircularProgress';
import MetricCard from '@/components/stats/MetricCard';
import Button from '@/components/ui/Button';
import { useStepTracker } from '@/hooks/useStepTracker';
import { useAppStore } from '@/store';
import { useTheme } from '@/context/ThemeContext';
import { getHealthStats, getWorkoutPlan } from '@/services/health';

const screenWidth = Dimensions.get('window').width - 32;
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HomeScreen() {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const stepTrackerReady = useStepTracker();

  const { user, stepsToday, caloriesToday, weeklyStats, setWeeklyStats } =
    useAppStore();

  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<any[]>([]);

  // Calculate step progress percentage
  const stepGoal = 10000;
  const stepPercentage = Math.min(
    Math.round((stepsToday / stepGoal) * 100),
    100
  );

  // Calculate calories progress percentage
  const caloriesGoal = 500;
  const caloriesPercentage = Math.min(
    Math.round((caloriesToday / caloriesGoal) * 100),
    100
  );

  useEffect(() => {
    if (user?._id) {
      Promise.all([
        getHealthStats(user._id, 7).catch(() => []),
        getWorkoutPlan(user._id).catch(() => ({ weekly_plan: {} })),
      ])
        .then(([stats, plan]) => {
          // Set weekly stats from backend
          if (stats.length) {
            setWeeklyStats(stats);
          }

          // Get today's workout
          const today = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
          });
          const todaysExercises = plan.weekly_plan?.[today] || [];
          setTodayWorkout(todaysExercises);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user?._id]);

  // Prepare chart data from weekly stats
  const prepareChartData = () => {
    const stepsMap = new Map<string, number>();
    if (weeklyStats?.length) {
      weeklyStats.forEach((stat) => {
        const day = new Date(stat.date).toLocaleDateString('en-US', {
          weekday: 'short',
        });
        stepsMap.set(day, stat.steps);
      });
    }

    return DAY_LABELS.map((day) => stepsMap.get(day) || 0);
  };

  const chartData = prepareChartData();

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDark ? '#111' : '#f5f5f5' },
      ]}
    >
      <Header title="Dashboard" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.metricsContainer}>
          {/* Step Counter */}
          <View style={styles.metricItem}>
            <CircularProgress
              percentage={stepPercentage}
              size={120}
              strokeWidth={12}
              text={`${stepsToday}`}
              subText="Steps"
              color="#4C1D95"
            />
            <View
              style={[
                styles.goalText,
                { backgroundColor: isDark ? '#222' : '#fff' },
                { borderColor: isDark ? '#333' : '#eee' },
              ]}
            >
              <Text
                style={[
                  styles.goalTextContent,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                Goal: {stepGoal}
              </Text>
            </View>
          </View>

          {/* Calorie Counter */}
          <View style={styles.metricItem}>
            <CircularProgress
              percentage={caloriesPercentage}
              size={120}
              strokeWidth={12}
              text={`${caloriesToday.toFixed(0)}`}
              subText="Calories"
              color="#0D9488"
              backgroundColor="#CCFBF1"
            />
            <View
              style={[
                styles.goalText,
                { backgroundColor: isDark ? '#222' : '#fff' },
                { borderColor: isDark ? '#333' : '#eee' },
              ]}
            >
              <Text
                style={[
                  styles.goalTextContent,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                Goal: {caloriesGoal}
              </Text>
            </View>
          </View>
        </View>

        {/* Chart Section */}
        <View
          style={[
            styles.chartContainer,
            { backgroundColor: isDark ? '#222' : '#fff' },
            { borderColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <Text
            style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}
          >
            Weekly Activity
          </Text>

          <LineChart
            data={{
              labels: DAY_LABELS,
              datasets: [
                {
                  data: chartData.length ? chartData : [0, 0, 0, 0, 0, 0, 0],
                },
              ],
            }}
            width={screenWidth - 32}
            height={180}
            chartConfig={{
              backgroundColor: isDark ? '#222' : '#fff',
              backgroundGradientFrom: isDark ? '#222' : '#fff',
              backgroundGradientTo: isDark ? '#222' : '#fff',
              decimalPlaces: 0,
              color: () => '#4C1D95',
              labelColor: () => (isDark ? '#bbb' : '#666'),
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#4C1D95',
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>

        {/* Vital Signs */}
        <View
          style={[
            styles.vitalsContainer,
            { backgroundColor: isDark ? '#222' : '#fff' },
            { borderColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <Text
            style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}
          >
            Vital Signs
          </Text>

          <View style={styles.vitalsGrid}>
            <MetricCard
              icon={<Heart size={24} color="#4C1D95" />}
              label="Heart Rate"
              value="72 bpm"
            />
            <MetricCard
              icon={<Thermometer size={24} color="#4C1D95" />}
              label="Temperature"
              value="36.6 °C"
            />
          </View>
        </View>

        {/* Today's Workout */}
        <View
          style={[
            styles.workoutContainer,
            { backgroundColor: isDark ? '#222' : '#fff' },
            { borderColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <Text
            style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}
          >
            Today's Workout
          </Text>

          {todayWorkout.length > 0 ? (
            <View style={styles.workoutList}>
              {todayWorkout.slice(0, 3).map((exercise, index) => (
                <View
                  key={index}
                  style={[
                    styles.exerciseItem,
                    { borderBottomColor: isDark ? '#333' : '#eee' },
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
                  <Text
                    style={[
                      styles.exerciseDetails,
                      { color: isDark ? '#bbb' : '#666' },
                    ]}
                  >
                    {exercise.sets} sets × {exercise.reps} reps
                  </Text>
                </View>
              ))}

              {todayWorkout.length > 3 && (
                <Text
                  style={[
                    styles.moreExercises,
                    { color: isDark ? '#bbb' : '#666' },
                  ]}
                >
                  + {todayWorkout.length - 3} more exercises
                </Text>
              )}

              <Button
                title="View Complete Plan"
                onPress={() => router.push('/plan')}
                type="outline"
                style={styles.viewPlanButton}
              />
            </View>
          ) : (
            <View style={styles.noWorkout}>
              <Text
                style={[
                  styles.noWorkoutText,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                No workout scheduled for today.
              </Text>
              <Button
                title="Create Workout Plan"
                onPress={() => router.push('/plan')}
                type="outline"
                style={styles.createPlanButton}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

import { Text } from 'react-native';
import { router, useRouter } from 'expo-router';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricItem: {
    alignItems: 'center',
    width: '48%',
  },
  goalText: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
  },
  goalTextContent: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  chartContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  vitalsContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  vitalsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  workoutContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  workoutList: {
    marginTop: 8,
  },
  exerciseItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  exerciseDetails: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginTop: 4,
  },
  moreExercises: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    marginTop: 12,
    marginBottom: 16,
  },
  viewPlanButton: {
    marginTop: 8,
  },
  noWorkout: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  noWorkoutText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    marginBottom: 16,
  },
  createPlanButton: {
    marginTop: 8,
  },
});
