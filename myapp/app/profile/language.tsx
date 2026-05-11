import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getUserData, updateUserData, getAuthToken } from '../../utils/auth';
import axios from 'axios';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
};

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
];

export default function LanguageScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');

  useEffect(() => {
    const loadUser = async () => {
      const data = await getUserData();
      if (data && data.language_preference) {
        setSelectedLang(data.language_preference);
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const handleSelectLanguage = async (code: string) => {
    setSelectedLang(code);
    setSaving(true);
    
    try {
      const token = await getAuthToken();
      const response = await axios.put('http://192.168.137.181:5000/api/auth/language', 
        { language: code },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data.status === 'success') {
        await updateUserData({ language_preference: code });
        // Can add a small toast or just silent update since it saves instantly
      } else {
        Alert.alert('Error', response.data.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update language');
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
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a' }}>App Language</Text>
      </View>

      <View className="p-6">
        <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#64748b', marginBottom: 24 }}>
          Select your preferred language for the app interface.
        </Text>

        <View className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          {LANGUAGES.map((lang, index) => {
            const isSelected = selectedLang === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                onPress={() => handleSelectLanguage(lang.code)}
                className={`flex-row items-center justify-between p-5 ${index !== LANGUAGES.length - 1 ? 'border-b border-slate-100' : ''} ${isSelected ? 'bg-emerald-50/50' : ''}`}
                disabled={saving && isSelected}
              >
                <View>
                  <Text style={{ fontFamily: W.Bold, fontSize: 16, color: isSelected ? '#059669' : '#1e293b' }}>
                    {lang.native}
                  </Text>
                  <Text style={{ fontFamily: W.Regular, fontSize: 13, color: '#64748b', marginTop: 2 }}>
                    {lang.name}
                  </Text>
                </View>

                {isSelected && (
                  saving ? (
                    <ActivityIndicator size="small" color="#10b981" />
                  ) : (
                    <CheckCircle2 size={24} color="#10b981" />
                  )
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}
