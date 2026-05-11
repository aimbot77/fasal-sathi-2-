import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Save, User, Phone, MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getUserData, updateUserData, getAuthToken } from '../../utils/auth';
import * as Location from 'expo-location';
import axios from 'axios';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
};

export default function PersonalInfoScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    location: ''
  });
  const [gettingLocation, setGettingLocation] = useState(false);

  const handleGetLocation = async () => {
    setGettingLocation(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Allow location access to use this feature.');
        return;
      }
      
      let location = await Location.getCurrentPositionAsync({});
      let geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });
      
      if (geocode.length > 0) {
        const place = geocode[0];
        const address = `${place.city || place.subregion || place.region}, ${place.country}`;
        setForm({ ...form, location: address });
      } else {
        setForm({ ...form, location: `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}` });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to get location');
    } finally {
      setGettingLocation(false);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      const data = await getUserData();
      if (data) {
        setForm({
          full_name: data.full_name || '',
          phone: data.phone || '',
          location: data.location || ''
        });
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const handleSave = async () => {
    if (!form.full_name) {
      Alert.alert('Error', 'Full Name is required');
      return;
    }

    setSaving(true);
    try {
      const token = await getAuthToken();
      // Use the actual network IP, usually 192.168.1.2 or the one from login.tsx
      const response = await axios.put('http://192.168.137.181:5000/api/auth/profile', form, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.status === 'success') {
        await updateUserData(form);
        Alert.alert('Success', 'Profile updated successfully', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        Alert.alert('Error', response.data.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <View className="px-6 py-4 bg-white flex-row items-center border-b border-slate-100 shadow-sm">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a' }}>Personal Information</Text>
      </View>

      <View className="p-6">
        {/* Full Name */}
        <View className="mb-6">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>Full Name</Text>
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <User size={20} color="#94a3b8" />
            <TextInput
              style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
              value={form.full_name}
              onChangeText={(text) => setForm({ ...form, full_name: text })}
              placeholder="Enter your full name"
            />
          </View>
        </View>

        {/* Phone */}
        <View className="mb-6">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>Phone Number</Text>
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <Phone size={20} color="#94a3b8" />
            <TextInput
              style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
              value={form.phone}
              onChangeText={(text) => setForm({ ...form, phone: text })}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Location */}
        <View className="mb-8">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>Location / Address</Text>
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <MapPin size={20} color="#94a3b8" />
            <TextInput
              style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
              value={form.location}
              onChangeText={(text) => setForm({ ...form, location: text })}
              placeholder="E.g. Sehore, Madhya Pradesh"
            />
            <TouchableOpacity onPress={handleGetLocation} disabled={gettingLocation} className="p-2 bg-emerald-50 rounded-full ml-2">
              {gettingLocation ? <ActivityIndicator size="small" color="#059669" /> : <MapPin size={16} color="#059669" />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          className={`flex-row justify-center items-center py-4 rounded-2xl ${saving ? 'bg-emerald-400' : 'bg-emerald-600'}`}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Save size={20} color="#ffffff" />
              <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#ffffff', marginLeft: 8 }}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
