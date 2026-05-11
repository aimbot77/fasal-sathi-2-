import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, MapPin, Phone, ArrowRight, Briefcase, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getUserData, updateUserData, getAuthToken } from '../../utils/auth';
import axios from 'axios';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function EssentialInfoScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  
  const [form, setForm] = useState({ 
    phone: '', 
    location: '',
    company_name: '',
    registration_id: '',
    kyc_uploaded: false
  });

  useEffect(() => {
    const loadUser = async () => {
      const data = await getUserData();
      if (data) {
        setUser(data);
        setForm(prev => ({ ...prev, phone: data.phone || '', location: data.location || '' }));
      }
    };
    loadUser();
  }, []);

  const isSeller = user?.role === 'shopkeeper';

  const handleNext = async () => {
    if (isSeller) {
      if (!form.company_name || !form.registration_id || !form.phone || !form.location) {
        Alert.alert('Required Fields', 'Please fill in all details including Company Name and GST Number.');
        return;
      }
      if (!form.kyc_uploaded) {
        Alert.alert('KYC Required', 'Please complete the KYC verification by checking the box.');
        return;
      }
    } else {
      // Farmer logic
      if (!form.phone && !form.location) {
        router.push('/onboarding/farm-setup');
        return;
      }
    }

    setLoading(true);
    try {
      const token = await getAuthToken();
      await axios.put('http://192.168.137.181:5000/api/auth/profile', form, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await updateUserData(form);
      
      if (isSeller) {
        router.replace('/(seller)');
      } else {
        router.push('/onboarding/farm-setup');
      }
    } catch (error) {
      if (isSeller) {
        Alert.alert('Error', 'Failed to save seller profile. Please try again.');
      } else {
        Alert.alert('Notice', 'Failed to save data, but you can update it later.');
        router.push('/onboarding/farm-setup');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (!isSeller) {
      router.push('/onboarding/farm-setup');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40, flexGrow: 1, justifyContent: 'center' }}>
        <Text style={{ fontFamily: W.Black, fontSize: 28, color: '#0f172a', marginBottom: 8 }}>
          {isSeller ? 'Seller Verification' : `Welcome, ${user ? user.full_name?.split(' ')[0] : 'Farmer'}!`}
        </Text>
        <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#64748b', marginBottom: 32 }}>
          {isSeller 
            ? "As a seller, it's compulsory to provide your business details for verification."
            : "Let's complete your profile so we can provide better local alerts and services."}
        </Text>

        {isSeller && (
          <>
            <View className="mb-4">
              <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>Company / Shop Name *</Text>
              <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
                <Briefcase size={20} color="#94a3b8" />
                <TextInput
                  style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
                  value={form.company_name}
                  onChangeText={(text) => setForm({ ...form, company_name: text })}
                  placeholder="E.g. Kisan Fertilizers Ltd"
                />
              </View>
            </View>

            <View className="mb-4">
              <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>GST Number *</Text>
              <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
                <FileText size={20} color="#94a3b8" />
                <TextInput
                  style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
                  value={form.registration_id}
                  onChangeText={(text) => setForm({ ...form, registration_id: text })}
                  placeholder="Enter GSTIN"
                  autoCapitalize="characters"
                />
              </View>
            </View>
          </>
        )}

        <View className="mb-4">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>Phone Number {isSeller && '*'}</Text>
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

        <View className="mb-8">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#475569', marginBottom: 8 }}>{isSeller ? 'Business Address *' : 'District / Village'}</Text>
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <MapPin size={20} color="#94a3b8" />
            <TextInput
              style={{ fontFamily: W.Regular, fontSize: 16, color: '#1e293b', flex: 1, marginLeft: 12 }}
              value={form.location}
              onChangeText={(text) => setForm({ ...form, location: text })}
              placeholder={isSeller ? "Full address of shop" : "Where is your farm located?"}
            />
          </View>
        </View>

        {isSeller && (
          <TouchableOpacity 
            onPress={() => setForm({...form, kyc_uploaded: !form.kyc_uploaded})}
            className="flex-row items-center mb-8 bg-amber-50 p-4 rounded-xl border border-amber-200"
          >
            <View className={`w-6 h-6 rounded border items-center justify-center mr-3 ${form.kyc_uploaded ? 'bg-amber-500 border-amber-500' : 'bg-white border-amber-300'}`}>
              {form.kyc_uploaded && <Text style={{color: 'white', fontWeight: 'bold'}}>✓</Text>}
            </View>
            <Text style={{ fontFamily: W.SemiBold, fontSize: 13, color: '#92400e', flex: 1 }}>
              I confirm that my KYC (Aadhar/PAN) has been manually verified with Fasal Sathi.
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          onPress={handleNext}
          className="bg-emerald-600 rounded-2xl py-4 items-center flex-row justify-center mb-4 shadow-sm shadow-emerald-900/20"
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#fff', marginRight: 8 }}>{isSeller ? 'Complete Registration' : 'Next'}</Text>
              <ArrowRight size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>

        {!isSeller && (
          <TouchableOpacity onPress={handleSkip} className="py-4 items-center">
            <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#94a3b8' }}>I'll do this later</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
