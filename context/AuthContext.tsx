import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';
import { loginUser, logoutUser, registerUser, requestPasswordReset } from '@/services/auth';

// Define user type based on the provided API response
export interface User {
  _id: string;
  email: string;
  fullName: string;
  gender?: string;
  age?: number;
  height?: number;
  weight?: number;
  birthday?: string;
  profileImage?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: {
    email: string;
    password: string;
    fullName: string;
    gender?: string;
    age?: number;
    height?: number;
    weight?: number;
    birthday?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  updateUserData: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  forgotPassword: async () => {},
  updateUserData: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const segments = useSegments();

  // Check if user is authenticated on initial load
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('@health_app_user');
        const storedToken = await AsyncStorage.getItem('@health_app_token');
        
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUserData();
  }, []);

  // Handle navigation based on auth state
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';

    if (!user && !inAuthGroup && !inOnboarding) {
      // If not logged in and not on an auth or onboarding screen, redirect to onboarding
      router.replace('/onboarding');
    } else if (user && (inAuthGroup || inOnboarding)) {
      // If logged in but on auth or onboarding screen, redirect to main app
      router.replace('/(app)/(tabs)');
    }
  }, [user, segments, isLoading]);

  const storeUserData = async (userData: User, userToken: string) => {
    try {
      await AsyncStorage.setItem('@health_app_user', JSON.stringify(userData));
      await AsyncStorage.setItem('@health_app_token', userToken);
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await loginUser(email, password);
      setUser(response.user);
      setToken(response.token);
      await storeUserData(response.user, response.token);
    } catch (error: any) {
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  const logout = async () => {
    setIsLoading(true);
    try {
      if (token) {
        await logoutUser(token);        // <-- call API
      }
      // clear storage
      await AsyncStorage.removeItem('@health_app_user');
      await AsyncStorage.removeItem('@health_app_token');
      // reset context
      setUser(null);
      setToken(null);
      // redirect
      router.replace('/(auth)/login');
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      setIsLoading(false);
    }
  };
  const signup = async (userData: any) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await registerUser(userData);
      setUser(response.user);
      setToken(response.token);
      await storeUserData(response.user, response.token);
    } catch (error: any) {
      setError(error.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

 

  const forgotPassword = async (email: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await requestPasswordReset(email);
    } catch (error: any) {
      setError(error.message || 'Failed to process password reset. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserData = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      storeUserData(updatedUser, token || '');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        error,
        login,
        signup,
        logout,
        forgotPassword,
        updateUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};