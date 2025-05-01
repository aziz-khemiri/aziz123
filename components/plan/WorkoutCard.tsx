import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronRight, Dumbbell } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

export interface Exercise {
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
}

interface WorkoutCardProps {
  day: string;
  exercises: Exercise[];
  isToday?: boolean;
  onPress: () => void;
}

export default function WorkoutCard({
  day,
  exercises,
  isToday = false,
  onPress,
}: WorkoutCardProps) {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isToday
            ? isDark
              ? '#4C1D95'
              : '#E9D5FF'
            : isDark
            ? '#222'
            : '#fff',
          borderColor: isDark ? '#444' : '#eee',
        },
      ]}
      onPress={onPress}
      disabled={exercises.length === 0}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Dumbbell
            size={16}
            color={isToday ? (isDark ? '#fff' : '#4C1D95') : isDark ? '#bbb' : '#666'}
          />
          <Text
            style={[
              styles.title,
              {
                color: isToday
                  ? isDark
                    ? '#fff'
                    : '#4C1D95'
                  : isDark
                  ? '#fff'
                  : '#333',
              },
            ]}
          >
            {day} {isToday && '(Today)'}
          </Text>
        </View>
        
        <View style={styles.exerciseCount}>
          <Text
            style={[
              styles.countText,
              {
                color: isToday
                  ? isDark
                    ? '#E9D5FF'
                    : '#4C1D95'
                  : isDark
                  ? '#bbb'
                  : '#666',
              },
            ]}
          >
            {exercises.length} exercises
          </Text>
          {exercises.length > 0 && (
            <ChevronRight
              size={16}
              color={isToday ? (isDark ? '#E9D5FF' : '#4C1D95') : isDark ? '#bbb' : '#666'}
            />
          )}
        </View>
      </View>
      
      {exercises.length > 0 ? (
        <View style={styles.exerciseList}>
          {exercises.slice(0, 2).map((exercise, index) => (
            <Text
              key={index}
              style={[
                styles.exerciseText,
                {
                  color: isToday
                    ? isDark
                      ? '#E9D5FF'
                      : '#4C1D95'
                    : isDark
                    ? '#bbb'
                    : '#666',
                },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              • {exercise.exercise}
            </Text>
          ))}
          {exercises.length > 2 && (
            <Text
              style={[
                styles.moreText,
                {
                  color: isToday
                    ? isDark
                      ? '#E9D5FF'
                      : '#4C1D95'
                    : isDark
                    ? '#bbb'
                    : '#666',
                },
              ]}
            >
              + {exercises.length - 2} more
            </Text>
          )}
        </View>
      ) : (
        <Text
          style={[
            styles.emptyText,
            { color: isDark ? '#888' : '#999' },
          ]}
        >
          Rest day
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    marginLeft: 6,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  exerciseCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    marginRight: 4,
  },
  exerciseList: {
    marginTop: 8,
  },
  exerciseText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginBottom: 2,
  },
  moreText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  emptyText: {
    fontStyle: 'italic',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginTop: 8,
  },
});