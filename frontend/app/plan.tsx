import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { tripAPI, quotationAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function PlanScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [travelers, setTravelers] = useState('1');
  const [preferences, setPreferences] = useState({
    accommodation: 'hotel',
    activities: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  const activityOptions = ['Sightseeing', 'Adventure', 'Culture', 'Food', 'Relaxation', 'Shopping'];

  const toggleActivity = (activity: string) => {
    setPreferences((prev) => ({
      ...prev,
      activities: prev.activities.includes(activity)
        ? prev.activities.filter((a) => a !== activity)
        : [...prev.activities, activity],
    }));
  };

  const handleGetQuotation = async () => {
    if (!destination || !startDate || !endDate) {
      Alert.alert('Missing Information', 'Please fill in destination and dates');
      return;
    }

    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to get quotation');
      return;
    }

    setLoading(true);
    try {
      // Create trip search
      const searchResponse = await tripAPI.createSearch({
        user_id: user.id,
        destination,
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        preferences: {
          budget,
          travelers: parseInt(travelers),
          accommodation: preferences.accommodation,
          activities: preferences.activities,
        },
      });

      // Generate quotation
      const quotationResponse = await quotationAPI.generate(
        user.id,
        searchResponse.data.id
      );

      Alert.alert(
        'Quotation Ready!',
        `Total Cost: $${quotationResponse.data.total_cost}\\n\\nQuotation has been saved to your account.`,
        [
          {
            text: 'View Details',
            onPress: () => router.push({
              pathname: '/quotation',
              params: { quotationId: quotationResponse.data.id },
            }),
          },
          { text: 'OK' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to generate quotation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Plan Your Trip</Text>
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Destination</Text>
            <TextInput
              style={styles.input}
              placeholder="Where do you want to go?"
              value={destination}
              onChangeText={setDestination}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dates</Text>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Start Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={startDate}
                  onChangeText={setStartDate}
                />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>End Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={endDate}
                  onChangeText={setEndDate}
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Travel Details</Text>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Travelers</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  value={travelers}
                  onChangeText={setTravelers}
                  keyboardType="number-pad"
                />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Budget (USD)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1000"
                  value={budget}
                  onChangeText={setBudget}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Accommodation</Text>
            <View style={styles.optionsRow}>
              {['hotel', 'hostel', 'resort', 'apartment'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionButton,
                    preferences.accommodation === type && styles.optionButtonActive,
                  ]}
                  onPress={() =>
                    setPreferences((prev) => ({ ...prev, accommodation: type }))
                  }
                >
                  <Text
                    style={[
                      styles.optionText,
                      preferences.accommodation === type && styles.optionTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.optionsGrid}>
              {activityOptions.map((activity) => (
                <TouchableOpacity
                  key={activity}
                  style={[
                    styles.activityButton,
                    preferences.activities.includes(activity) &&
                      styles.activityButtonActive,
                  ]}
                  onPress={() => toggleActivity(activity)}
                >
                  <Text
                    style={[
                      styles.activityText,
                      preferences.activities.includes(activity) &&
                        styles.activityTextActive,
                    ]}
                  >
                    {activity}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleGetQuotation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="document-text-outline" size={24} color="white" />
                <Text style={styles.submitButtonText}>Get Quotation</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  row: {
    flexDirection: 'row',
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  optionButtonActive: {
    backgroundColor: '#3b5998',
    borderColor: '#3b5998',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  optionTextActive: {
    color: 'white',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  activityButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activityButtonActive: {
    backgroundColor: '#3b5998',
    borderColor: '#3b5998',
  },
  activityText: {
    fontSize: 14,
    color: '#666',
  },
  activityTextActive: {
    color: 'white',
  },
  submitButton: {
    backgroundColor: '#3b5998',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});