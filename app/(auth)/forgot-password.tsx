import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter } from 'expo-router';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { ArrowLeft } from 'lucide-react-native';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { forgotPassword, isLoading, error } = useAuth();
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validate = () => {
    if (!email) {
      setValidationError('Email is required');
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setValidationError('Invalid email address');
      return false;
    }
    
    setValidationError('');
    return true;
  };

  const handleSubmit = async () => {
    if (validate()) {
      await forgotPassword(email);
      setSubmitted(true);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? '#111' : '#fff' },
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={isDark ? '#fff' : '#333'} />
          </TouchableOpacity>
          <ThemeToggle />
        </View>
        
        {submitted ? (
          <View style={styles.successContainer}>
            <Image
              source={{ uri: 'https://images.pexels.com/photos/5234249/pexels-photo-5234249.jpeg' }}
              style={styles.successImage}
              resizeMode="cover"
            />
            <Text
              style={[
                styles.title,
                { color: isDark ? '#fff' : '#333' },
              ]}
            >
              Check Your Email
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: isDark ? '#bbb' : '#666' },
              ]}
            >
              We've sent instructions to reset your password to {email}
            </Text>
            <Button
              title="Back to Login"
              onPress={() => router.replace('/login')}
              fullWidth
              style={styles.backToLoginButton}
            />
          </View>
        ) : (
          <>
            <Text
              style={[
                styles.title,
                { color: isDark ? '#fff' : '#333' },
              ]}
            >
              Forgot Password?
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: isDark ? '#bbb' : '#666' },
              ]}
            >
              Enter your email to receive a password reset link
            </Text>
            
            <View style={styles.form}>
              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                error={validationError}
              />
              
              {error && (
                <Text style={styles.errorText}>{error}</Text>
              )}
              
              <Button
                title="Send Reset Link"
                onPress={handleSubmit}
                loading={isLoading}
                fullWidth
                style={styles.submitButton}
              />
              
              <TouchableOpacity
                onPress={() => router.back()}
                style={styles.cancelContainer}
              >
                <Text
                  style={[
                    styles.cancelText,
                    { color: isDark ? '#bbb' : '#666' },
                  ]}
                >
                  Back to Login
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    marginBottom: 32,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  errorText: {
    color: '#DC2626',
    fontFamily: 'Inter-Regular',
    marginTop: 8,
    marginBottom: 16,
  },
  submitButton: {
    marginTop: 16,
  },
  cancelContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  cancelText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  successImage: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginBottom: 24,
  },
  backToLoginButton: {
    marginTop: 24,
  },
});