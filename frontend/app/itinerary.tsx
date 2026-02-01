import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { itineraryAPI } from '../services/api';
import { format } from 'date-fns';

export default function ItineraryScreen() {
  const router = useRouter();
  const { itineraryId } = useLocalSearchParams();
  const [itinerary, setItinerary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItinerary();
  }, [itineraryId]);

  const loadItinerary = async () => {
    try {
      const response = await itineraryAPI.get(itineraryId as string);
      setItinerary(response.data);
    } catch (error) {
      console.error('Failed to load itinerary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b5998" />
      </View>
    );
  }

  if (!itinerary) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.errorText}>Itinerary not found</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Trip Details</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.tripCard}>
          <Text style={styles.tripName}>{itinerary.trip_name}</Text>
          <View style={styles.destination}>
            <Ionicons name="location" size={20} color="#3b5998" />
            <Text style={styles.destinationText}>{itinerary.destination}</Text>
          </View>
          <View style={styles.dates}>
            <Text style={styles.dateText}>
              {format(new Date(itinerary.start_date), 'MMM dd')} -{' '}
              {format(new Date(itinerary.end_date), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Activities</Text>
        {itinerary.activities && itinerary.activities.length > 0 ? (
          itinerary.activities.map((activity: any, index: number) => (
            <View key={activity.id || index} style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <View style={styles.activityType}>
                  <Text style={styles.activityTypeText}>{activity.activity_type}</Text>
                </View>
              </View>
              <Text style={styles.activityDescription}>{activity.description}</Text>
              <View style={styles.activityDetails}>
                <View style={styles.activityDetail}>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.activityDetailText}>
                    {format(new Date(activity.scheduled_time), 'MMM dd, hh:mm a')}
                  </Text>
                </View>
                <View style={styles.activityDetail}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.activityDetailText}>{activity.location}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noActivities}>No activities scheduled</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  tripCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  tripName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  destination: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  destinationText: {
    fontSize: 18,
    color: '#666',
  },
  dates: {
    marginTop: 8,
  },
  dateText: {
    fontSize: 16,
    color: '#999',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  activityCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  activityType: {
    backgroundColor: '#3b5998',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activityTypeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  activityDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  activityDetails: {
    gap: 8,
  },
  activityDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activityDetailText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#3b5998',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 24,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  noActivities: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 24,
  },
});