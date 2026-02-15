import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { monumentAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function DiscoverScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please allow photo library access to select images');
        return;
      }

      const result = await ImagePicker.launchImagePickerAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
        setResult(null);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow camera access');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
      setResult(null);
    }
  };

  const identifyMonument = async () => {
    if (!image) return;

    setLoading(true);
    setResult(null);

    try {
      const base64Data = image.split(',')[1];
      const response = await monumentAPI.identify(base64Data, user?.id);
      
      // Parse the response - it's a text response from Gemini
      const aiResponse = response.data.data;
      
      // Try to extract JSON if present, otherwise use the text as-is
      let parsedData;
      try {
        // Look for JSON in the response
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedData = JSON.parse(jsonMatch[0]);
        } else {
          // If no JSON, structure the text response
          parsedData = {
            monument_name: "Identified Location",
            description: aiResponse,
            historical_info: "",
            location: "",
            nearby_hotels: [],
            nearby_restaurants: [],
            nearby_attractions: []
          };
        }
      } catch (e) {
        // Fallback to text display
        parsedData = {
          monument_name: "Monument Information",
          description: aiResponse,
          historical_info: "",
          location: "",
          nearby_hotels: [],
          nearby_restaurants: [],
          nearby_attractions: []
        };
      }
      
      setResult(parsedData);
    } catch (error: any) {
      if (error.response?.status === 404) {
        Alert.alert(
          'Not Recognized',
          'No history found - this does not appear to be a recognized monument or tourist attraction'
        );
      } else {
        Alert.alert('Error', 'Failed to identify monument. Please try again.');
      }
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
        <Text style={styles.title}>Discover Places</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.instructionCard}>
          <Ionicons name="camera-outline" size={48} color="#3b5998" />
          <Text style={styles.instructionTitle}>AI Monument Recognition</Text>
          <Text style={styles.instructionText}>
            Take a photo or select from gallery to identify monuments and discover their history
          </Text>
        </View>

        {!image ? (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
              <Ionicons name="camera" size={32} color="white" />
              <Text style={styles.actionButtonText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonSecondary]}
              onPress={pickImage}
            >
              <Ionicons name="images" size={32} color="#3b5998" />
              <Text style={[styles.actionButtonText, { color: '#3b5998' }]}>
                Choose from Gallery
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.imageContainer}>
            <Image source={{ uri: image }} style={styles.image} />
            <View style={styles.imageActions}>
              <TouchableOpacity
                style={styles.retakeButton}
                onPress={() => {
                  setImage(null);
                  setResult(null);
                }}
              >
                <Ionicons name="close-circle" size={24} color="#666" />
                <Text style={styles.retakeButtonText}>Retake</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.identifyButton}
                onPress={identifyMonument}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Ionicons name="search" size={24} color="white" />
                    <Text style={styles.identifyButtonText}>Identify</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {result && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Ionicons name="location" size={32} color="#3b5998" />
              <Text style={styles.resultTitle}>{result.monument_name}</Text>
            </View>

            {result.location && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="map-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Location</Text>
                </View>
                <Text style={styles.sectionText}>{result.location}</Text>
              </View>
            )}

            {result.description && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="information-circle-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Description</Text>
                </View>
                <Text style={styles.sectionText}>{result.description}</Text>
              </View>
            )}

            {result.historical_info && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="time-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Historical Information</Text>
                </View>
                <Text style={styles.sectionText}>{result.historical_info}</Text>
              </View>
            )}

            {result.nearby_hotels && result.nearby_hotels.length > 0 && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="bed-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Nearby Hotels</Text>
                </View>
                {result.nearby_hotels.map((hotel: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.listItemText}>{hotel}</Text>
                  </View>
                ))}
              </View>
            )}

            {result.nearby_restaurants && result.nearby_restaurants.length > 0 && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="restaurant-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Nearby Restaurants</Text>
                </View>
                {result.nearby_restaurants.map((restaurant: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#FF9800" />
                    <Text style={styles.listItemText}>{restaurant}</Text>
                  </View>
                ))}
              </View>
            )}

            {result.nearby_attractions && result.nearby_attractions.length > 0 && (
              <View style={styles.resultSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="star-outline" size={20} color="#3b5998" />
                  <Text style={styles.sectionTitle}>Nearby Attractions</Text>
                </View>
                {result.nearby_attractions.map((attraction: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#2196F3" />
                    <Text style={styles.listItemText}>{attraction}</Text>
                  </View>
                ))}
              </View>
            )}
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
  instructionCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  instructionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  actionButtons: {
    gap: 16,
  },
  actionButton: {
    backgroundColor: '#3b5998',
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  actionButtonSecondary: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#3b5998',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  imageContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  imageActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  retakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    gap: 8,
  },
  retakeButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  identifyButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#3b5998',
    gap: 8,
  },
  identifyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginTop: 24,
    overflow: 'hidden',
  },
  resultHeader: {
    backgroundColor: '#3b5998',
    padding: 24,
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 12,
    textAlign: 'center',
  },
  resultSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
});