import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, View, StyleSheet, Text, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useAppStore } from '@/store';
import { getHealthStats } from '@/services/health';
import Header from '@/components/ui/Header';
import CircularProgress from '@/components/stats/CircularProgress';
import { Calendar, Clock, Zap } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

const screenWidth = Dimensions.get('window').width - 32;

export default function ActivityScreen() {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const { user, stepsToday, caloriesToday, weeklyStats, setWeeklyStats } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'day' | 'week'>('day');
  
  useEffect(() => {
    if (user?._id) {
      // Load 7 days of stats for weekly view
      getHealthStats(user._id, 7)
        .then((stats) => {
          setWeeklyStats(stats);
        })
        .catch((error) => {
          console.error('Failed to load health stats', error);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user?._id]);
  
  // Prepare stats for display
  const stepGoal = 10000;
  const calorieGoal = 500;
  const stepPercentage = Math.min(Math.round((stepsToday / stepGoal) * 100), 100);
  const caloriePercentage = Math.min(Math.round((caloriesToday / calorieGoal) * 100), 100);
  
  // Calculate activity time (minutes) based on steps
  const activityMinutes = Math.round(stepsToday / 100);
  const activityGoal = 60; // 60 minutes
  const activityPercentage = Math.min(Math.round((activityMinutes / activityGoal) * 100), 100);
  
  // Prepare chart data for week view
  const prepareWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const stepsData = Array(7).fill(0);
    const caloriesData = Array(7).fill(0);
    
    if (weeklyStats && weeklyStats.length > 0) {
      weeklyStats.forEach((stat) => {
        const date = new Date(stat.date);
        const dayIndex = date.getDay() - 1; // Convert to 0-6 (Mon-Sun)
        const adjustedIndex = dayIndex < 0 ? 6 : dayIndex; // Handle Sunday
        
        stepsData[adjustedIndex] = stat.steps;
        caloriesData[adjustedIndex] = stat.caloriesBurned;
      });
    }
    
    return { days, stepsData, caloriesData };
  };
  
  const weeklyData = prepareWeeklyData();
  
  // Day breakdown (hours)
  const dayHours = ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM'];
  const dayStepsData = [1200, 1800, 2500, 1500, 2000, 1000]; // Simulated data for hourly activity

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDark ? '#111' : '#f5f5f5' },
      ]}
    >
      <Header title="Activity" />
      
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress Summary */}
        <View style={styles.summaryRow}>
          <View
            style={[
              styles.tabSelector,
              { backgroundColor: isDark ? '#222' : '#fff' },
              { borderColor: isDark ? '#333' : '#eee' },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'day' && [
                  styles.activeTab,
                  { backgroundColor: isDark ? '#333' : '#E9D5FF' },
                ],
              ]}
              onPress={() => setActiveTab('day')}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      activeTab === 'day'
                        ? isDark
                          ? '#fff'
                          : '#4C1D95'
                        : isDark
                        ? '#bbb'
                        : '#666',
                  },
                ]}
              >
                Today
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'week' && [
                  styles.activeTab,
                  { backgroundColor: isDark ? '#333' : '#E9D5FF' },
                ],
              ]}
              onPress={() => setActiveTab('week')}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      activeTab === 'week'
                        ? isDark
                          ? '#fff'
                          : '#4C1D95'
                        : isDark
                        ? '#bbb'
                        : '#666',
                  },
                ]}
              >
                This Week
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Metrics Display */}
        <View style={styles.metricsContainer}>
          <View style={styles.metricItem}>
            <View style={styles.metricHeader}>
              <View style={styles.iconContainer}>
                <Zap size={20} color="#4C1D95" />
              </View>
              <Text
                style={[
                  styles.metricLabel,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                Steps
              </Text>
            </View>
            <CircularProgress
              percentage={stepPercentage}
              size={100}
              strokeWidth={10}
              text={stepsToday.toString()}
              subText={`/${stepGoal}`}
              color="#4C1D95"
            />
          </View>
          
          <View style={styles.metricItem}>
            <View style={styles.metricHeader}>
              <View style={styles.iconContainer}>
                <Clock size={20} color="#0D9488" />
              </View>
              <Text
                style={[
                  styles.metricLabel,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                Active Time
              </Text>
            </View>
            <CircularProgress
              percentage={activityPercentage}
              size={100}
              strokeWidth={10}
              text={`${activityMinutes}`}
              subText="min"
              color="#0D9488"
              backgroundColor="#CCFBF1"
            />
          </View>
          
          <View style={styles.metricItem}>
            <View style={styles.metricHeader}>
              <View style={styles.iconContainer}>
                <Calendar size={20} color="#DC2626" />
              </View>
              <Text
                style={[
                  styles.metricLabel,
                  { color: isDark ? '#bbb' : '#666' },
                ]}
              >
                Calories
              </Text>
            </View>
            <CircularProgress
              percentage={caloriePercentage}
              size={100}
              strokeWidth={10}
              text={caloriesToday.toFixed(0)}
              subText="kcal"
              color="#DC2626"
              backgroundColor="#FEE2E2"
            />
          </View>
        </View>
        
        {/* Charts */}
        <View
          style={[
            styles.chartContainer,
            { backgroundColor: isDark ? '#222' : '#fff' },
            { borderColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <Text
            style={[
              styles.chartTitle,
              { color: isDark ? '#fff' : '#333' },
            ]}
          >
            {activeTab === 'day' ? 'Today\'s Activity' : 'Weekly Activity'}
          </Text>
          
          {activeTab === 'day' ? (
            <BarChart
              data={{
                labels: dayHours,
                datasets: [
                  {
                    data: dayStepsData,
                  },
                ],
              }}
              width={screenWidth - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: isDark ? '#222' : '#fff',
                backgroundGradientFrom: isDark ? '#222' : '#fff',
                backgroundGradientTo: isDark ? '#222' : '#fff',
                decimalPlaces: 0,
                color: () => '#4C1D95',
                labelColor: () => isDark ? '#bbb' : '#666',
                style: {
                  borderRadius: 16,
                },
                barPercentage: 0.6,
              }}
              style={styles.chart}
            />
          ) : (
            <LineChart
              data={{
                labels: weeklyData.days,
                datasets: [
                  {
                    data: weeklyData.stepsData,
                  },
                ],
              }}
              width={screenWidth - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: isDark ? '#222' : '#fff',
                backgroundGradientFrom: isDark ? '#222' : '#fff',
                backgroundGradientTo: isDark ? '#222' : '#fff',
                decimalPlaces: 0,
                color: () => '#4C1D95',
                labelColor: () => isDark ? '#bbb' : '#666',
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
          )}
        </View>
        
        {/* Calories Chart */}
        <View
          style={[
            styles.chartContainer,
            { backgroundColor: isDark ? '#222' : '#fff' },
            { borderColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <Text
            style={[
              styles.chartTitle,
              { color: isDark ? '#fff' : '#333' },
            ]}
          >
            {activeTab === 'day' ? 'Today\'s Calories' : 'Weekly Calories'}
          </Text>
          
          {activeTab === 'week' ? (
            <BarChart
              data={{
                labels: weeklyData.days,
                datasets: [
                  {
                    data: weeklyData.caloriesData,
                  },
                ],
              }}
              width={screenWidth - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: isDark ? '#222' : '#fff',
                backgroundGradientFrom: isDark ? '#222' : '#fff',
                backgroundGradientTo: isDark ? '#222' : '#fff',
                decimalPlaces: 0,
                color: () => '#DC2626',
                labelColor: () => isDark ? '#bbb' : '#666',
                style: {
                  borderRadius: 16,
                },
                barPercentage: 0.6,
              }}
              style={styles.chart}
            />
          ) : (
            <BarChart
              data={{
                labels: dayHours,
                datasets: [
                  {
                    data: [120, 180, 250, 150, 200, 100], // Simulated calorie data
                  },
                ],
              }}
              width={screenWidth - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: isDark ? '#222' : '#fff',
                backgroundGradientFrom: isDark ? '#222' : '#fff',
                backgroundGradientTo: isDark ? '#222' : '#fff',
                decimalPlaces: 0,
                color: () => '#DC2626',
                labelColor: () => isDark ? '#bbb' : '#666',
                style: {
                  borderRadius: 16,
                },
                barPercentage: 0.6,
              }}
              style={styles.chart}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  tabSelector: {
    flexDirection: 'row',
    borderRadius: 24,
    padding: 4,
    borderWidth: 1,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeTab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  metricItem: {
    alignItems: 'center',
    width: '33%',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    marginRight: 4,
  },
  metricLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  chartContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
});