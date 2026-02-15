import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerForPushNotificationsAsync } from '../services/notifications';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    // Register for push notifications when user logs in
    if (user) {
      registerForPushNotificationsAsync(user.id).catch(console.error);
    }
  }, [user]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    logout();
    router.replace('/');
  };

  const features = [
    {
      icon: 'qr-code-outline',
      title: 'Scan QR Code',
      description: 'Scan your voucher to access your trip',
      route: '/scan',
      color: '#4CAF50',
    },
    {
      icon: 'camera-outline',
      title: 'Discover',
      description: 'Identify monuments with AI',
      route: '/discover',
      color: '#2196F3',
    },
    {
      icon: 'search-outline',
      title: 'Plan Trip',
      description: 'Search and plan your journey',
      route: '/plan',
      color: '#FF9800',
    },
    {
      icon: 'calendar-outline',
      title: 'My Trips',
      description: 'View your itineraries',
      route: '/trips',
      color: '#9C27B0',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{user?.name || 'Traveler'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeCard}>
          <Ionicons name="airplane" size={48} color="#3b5998" />
          <Text style={styles.welcomeTitle}>Welcome to JourneyHub!</Text>
          <Text style={styles.welcomeText}>
            {user?.user_type === 'service_provider'
              ? 'Manage your services and view upcoming bookings'
              : 'Start exploring and planning your next adventure'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.featureCard, { borderLeftColor: feature.color }]}
              onPress={() => router.push(feature.route as any)}
            >
              <View style={[styles.iconContainer, { backgroundColor: feature.color + '20' }]}>
                <Ionicons name={feature.icon as any} size={32} color={feature.color} />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#ccc" />
            </TouchableOpacity>
          ))}
        </View>

        {user?.user_type === 'service_provider' && (
          <View style={styles.providerSection}>
            <Text style={styles.sectionTitle}>Service Provider Dashboard</Text>
            <View style={styles.providerCard}>
              <Ionicons name="briefcase-outline" size={32} color="#3b5998" />
              <Text style={styles.providerText}>
                View upcoming service requests and manage your schedule
              </Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'white',
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  welcomeCard: {
    backgroundColor: 'white',
    margin: 24,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  welcomeText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 24,
    marginBottom: 16,
  },
  featuresGrid: {
    paddingHorizontal: 24,
    gap: 16,
  },
  featureCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureContent: {
    flex: 1,
    marginLeft: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  providerSection: {
    marginTop: 32,
    marginBottom: 24,
  },
  providerCard: {
    backgroundColor: 'white',
    marginHorizontal: 24,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  providerText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
  },
});
