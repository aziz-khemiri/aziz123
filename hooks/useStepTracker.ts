import { useEffect, useState } from 'react';
import { Pedometer } from 'expo-sensors';
import { Platform } from 'react-native';
import { useAppStore } from '@/store';
import { updateDailyStats } from '@/services/health';

export function useStepTracker() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);
  const { user, updateSteps, updateCalories } = useAppStore();

  // Calculate calories based on steps, weight, and an average stride length
  const calculateCalories = (steps: number, weight: number = 70) => {
    // Simple calculation - can be refined for more accuracy
    const caloriesPerStep = 0.04 * (weight / 70);
    return steps * caloriesPerStep;
  };

  // Initialize and manage the step counter
  useEffect(() => {
    let isMounted = true;

    const initializeStepCounter = async () => {
      try {
        // Skip on web platform
        if (Platform.OS === 'web') {
          if (isMounted) {
            // Simulate step data for web
            const simulatedSteps = Math.floor(Math.random() * 5000) + 2000;
            const simulatedCalories = calculateCalories(simulatedSteps);
            
            updateSteps(simulatedSteps);
            updateCalories(simulatedCalories);
            setIsAvailable(true);
          }
          return;
        }

        const permission = await Pedometer.requestPermissionsAsync();
        if (permission.status !== 'granted') {
          console.log('Step counter permission not granted');
          return;
        }

        const isStepCountAvailable = await Pedometer.isAvailableAsync();
        if (isMounted) {
          setIsAvailable(isStepCountAvailable);
        }

        if (isStepCountAvailable) {
          // Get steps for today
          const now = new Date();
          const midnight = new Date(now);
          midnight.setHours(0, 0, 0, 0);

          const { steps } = await Pedometer.getStepCountAsync(midnight, now);
          const calories = calculateCalories(steps, user.weight);
          
          if (isMounted) {
            updateSteps(steps);
            updateCalories(calories);
          }

          // Save to backend if user is logged in
          if (user?._id) {
            updateDailyStats(
              user._id,
              new Date().toISOString(),
              steps,
              calories
            ).catch(err => console.error('Failed to update stats:', err));
          }

          // Subscribe to step counter updates
          const stepSubscription = Pedometer.watchStepCount(result => {
            if (isMounted) {
              const newSteps = steps + result.steps;
              const newCalories = calculateCalories(newSteps, user.weight);
              
              updateSteps(newSteps);
              updateCalories(newCalories);

              // Update backend occasionally (e.g., every 100 steps)
              if (newSteps % 100 === 0 && user?._id) {
                updateDailyStats(
                  user._id,
                  new Date().toISOString(),
                  newSteps,
                  newCalories
                ).catch(err => console.error('Failed to update stats:', err));
              }
            }
          });

          if (isMounted) {
            setSubscription(stepSubscription);
          }
        }
      } catch (error) {
        console.error('Error setting up step counter:', error);
      }
    };

    initializeStepCounter();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, [user?._id]);

  return isAvailable;
}