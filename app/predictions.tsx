import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, TextInput, Surface } from 'react-native-paper';
import { Activity, Heart } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import Header from '@/components/ui/Header';
import { predictDiabetes, predictBloodPressure } from '@/services/health';

interface PredictionResult {
  probability: number;
  risk_level: string;
  recommendations: string[];
}

export default function PredictionsScreen() {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'diabetes' | 'bp'>('diabetes');
  
  // Form states
  const [diabetesForm, setDiabetesForm] = useState({
    glucose: '',
    insulin: '',
    bmi: '',
    age: '',
  });
  
  const [bpForm, setBpForm] = useState({
    age: '',
    weight: '',
    height: '',
    cholesterol: '',
  });
  
  const [result, setResult] = useState<PredictionResult | null>(null);

  const handlePredict = async () => {
    setLoading(true);
    try {
      if (activeTab === 'diabetes') {
        const res = await predictDiabetes({
          glucose: parseFloat(diabetesForm.glucose),
          insulin: parseFloat(diabetesForm.insulin),
          bmi: parseFloat(diabetesForm.bmi),
          age: parseInt(diabetesForm.age),
        });
        setResult(res);
      } else {
        const res = await predictBloodPressure({
          age: parseInt(bpForm.age),
          weight: parseFloat(bpForm.weight),
          height: parseFloat(bpForm.height),
          cholesterol: parseFloat(bpForm.cholesterol),
        });
        setResult(res);
      }
    } catch (error) {
      console.error('Prediction error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#111' : '#f5f5f5' }]}>
      <Header title="Health Predictions" />
      
      <View style={styles.content}>
        <View style={styles.tabs}>
          <Button
            mode={activeTab === 'diabetes' ? 'contained' : 'outlined'}
            onPress={() => {
              setActiveTab('diabetes');
              setResult(null);
            }}
            icon={() => <Activity size={20} color={activeTab === 'diabetes' ? '#fff' : isDark ? '#fff' : '#4C1D95'} />}
            style={styles.tab}
          >
            Diabetes
          </Button>
          
          <Button
            mode={activeTab === 'bp' ? 'contained' : 'outlined'}
            onPress={() => {
              setActiveTab('bp');
              setResult(null);
            }}
            icon={() => <Heart size={20} color={activeTab === 'bp' ? '#fff' : isDark ? '#fff' : '#4C1D95'} />}
            style={styles.tab}
          >
            Blood Pressure
          </Button>
        </View>

        <Surface style={[styles.formCard, { backgroundColor: isDark ? '#222' : '#fff' }]}>
          {activeTab === 'diabetes' ? (
            <>
              <TextInput
                label="Glucose Level (mg/dL)"
                value={diabetesForm.glucose}
                onChangeText={text => setDiabetesForm(prev => ({ ...prev, glucose: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="Insulin (µU/ml)"
                value={diabetesForm.insulin}
                onChangeText={text => setDiabetesForm(prev => ({ ...prev, insulin: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="BMI"
                value={diabetesForm.bmi}
                onChangeText={text => setDiabetesForm(prev => ({ ...prev, bmi: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="Age"
                value={diabetesForm.age}
                onChangeText={text => setDiabetesForm(prev => ({ ...prev, age: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
            </>
          ) : (
            <>
              <TextInput
                label="Age"
                value={bpForm.age}
                onChangeText={text => setBpForm(prev => ({ ...prev, age: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="Weight (kg)"
                value={bpForm.weight}
                onChangeText={text => setBpForm(prev => ({ ...prev, weight: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="Height (cm)"
                value={bpForm.height}
                onChangeText={text => setBpForm(prev => ({ ...prev, height: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                label="Cholesterol (mg/dL)"
                value={bpForm.cholesterol}
                onChangeText={text => setBpForm(prev => ({ ...prev, cholesterol: text }))}
                keyboardType="numeric"
                style={styles.input}
              />
            </>
          )}

          <Button
            mode="contained"
            onPress={handlePredict}
            loading={loading}
            style={styles.predictButton}
          >
            Get Prediction
          </Button>
        </Surface>

        {result && (
          <Surface style={[styles.resultCard, { backgroundColor: isDark ? '#222' : '#fff' }]}>
            <Text style={[styles.resultTitle, { color: isDark ? '#fff' : '#333' }]}>
              Prediction Results
            </Text>
            
            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: isDark ? '#bbb' : '#666' }]}>
                Risk Level:
              </Text>
              <Text 
                style={[
                  styles.resultValue,
                  { 
                    color: result.risk_level === 'High' ? '#DC2626' : 
                           result.risk_level === 'Medium' ? '#F59E0B' : '#10B981'
                  }
                ]}
              >
                {result.risk_level}
              </Text>
            </View>
            
            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: isDark ? '#bbb' : '#666' }]}>
                Probability:
              </Text>
              <Text style={[styles.resultValue, { color: isDark ? '#fff' : '#333' }]}>
                {(result.probability * 100).toFixed(1)}%
              </Text>
            </View>
            
            <Text style={[styles.recommendationsTitle, { color: isDark ? '#fff' : '#333' }]}>
              Recommendations:
            </Text>
            {result.recommendations.map((rec, index) => (
              <Text 
                key={index}
                style={[styles.recommendation, { color: isDark ? '#bbb' : '#666' }]}
              >
                • {rec}
              </Text>
            ))}
          </Surface>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    marginHorizontal: 4,
  },
  formCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  predictButton: {
    marginTop: 8,
  },
  resultCard: {
    padding: 16,
    borderRadius: 16,
  },
  resultTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  resultValue: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
  },
  recommendationsTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    marginTop: 16,
    marginBottom: 8,
  },
  recommendation: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 22,
    marginBottom: 4,
  },
});