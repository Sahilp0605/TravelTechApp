import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { itineraryAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { format } from 'date-fns';

export default function TripsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadTrips();
    }
  }, [user]);

  const loadTrips = async () => {
    try {
      const response = await itineraryAPI.getUserItineraries(user!.id);
      setTrips(response.data);
    } catch (error) {
      console.error('Failed to load trips:', error);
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>My Trips</Text>
        <View style={styles.placeholder} />
      </View>
      
      {trips.length === 0 ? (
        <View style={styles.emptyContent}>
          <Ionicons name="calendar-outline" size={80} color="#ccc" />
          <Text style={styles.emptyMessage}>No trips yet</Text>
          <Text style={styles.emptyDescription}>
            Your trip itineraries will appear here once you scan a QR code or create a new trip
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/scan')}
          >
            <Ionicons name="qr-code-outline" size={24} color="white" />
            <Text style={styles.primaryButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {trips.map((trip) => (
            <TouchableOpacity
              key={trip.id}
              style={styles.tripCard}
              onPress={() => router.push({
                pathname: '/itinerary',
                params: { itineraryId: trip.id },
              })}
            >
              <View style={styles.tripHeader}>
                <View style={styles.tripIcon}>
                  <Ionicons name="airplane" size={24} color="#3b5998" />
                </View>
                <View style={styles.tripInfo}>
                  <Text style={styles.tripName}>{trip.trip_name}</Text>
                  <View style={styles.destination}>
                    <Ionicons name="location" size={16} color="#666" />
                    <Text style={styles.destinationText}>{trip.destination}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#ccc" />
              </View>
              <View style={styles.tripDates}>
                <Ionicons name="calendar-outline" size={16} color="#999" />
                <Text style={styles.dateText}>
                  {format(new Date(trip.start_date), 'MMM dd')} -{' '}
                  {format(new Date(trip.end_date), 'MMM dd, yyyy')}
                </Text>
              </View>
              {trip.activities && trip.activities.length > 0 && (
                <View style={styles.tripStats}>
                  <View style={styles.stat}>
                    <Ionicons name="list" size={16} color="#3b5998" />
                    <Text style={styles.statText}>{trip.activities.length} activities</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 24,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#3b5998',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 32,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  tripCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tripIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripInfo: {
    flex: 1,
    marginLeft: 16,
  },
  tripName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  destination: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  destinationText: {
    fontSize: 14,
    color: '#666',
  },
  tripDates: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dateText: {
    fontSize: 14,
    color: '#999',
  },
  tripStats: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: '#666',
  },
});