import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sprout, Map, CloudRain, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function FarmSetupScreen() {
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);

  const handleFinish = () => {
    // In a real app, save these preferences to the backend/AsyncStorage
    router.replace('/(tabs)');
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
        <Text style={{ fontFamily: W.Black, fontSize: 28, color: '#0f172a', marginBottom: 8 }}>
          Customize your Farm
        </Text>
        <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#64748b', marginBottom: 32 }}>
          Help us tailor weather alerts, market prices, and crop advice specifically for you.
        </Text>

        <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#1e293b', marginBottom: 12 }}>
          What is your Farm Size?
        </Text>
        <View className="flex-row flex-wrap justify-between mb-8">
          {['< 1 Acre', '1-5 Acres', '5-10 Acres', '10+ Acres'].map((size) => (
            <TouchableOpacity 
              key={size}
              onPress={() => setSelectedSize(size)}
              className={`w-[48%] py-4 rounded-2xl border mb-3 items-center justify-center ${selectedSize === size ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-200'}`}
            >
              <Text style={{ fontFamily: selectedSize === size ? W.Bold : W.SemiBold, fontSize: 13, color: selectedSize === size ? '#059669' : '#475569' }}>
                {size}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#1e293b', marginBottom: 12 }}>
          Primary Crops
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-10">
          {['Wheat', 'Rice', 'Sugarcane', 'Cotton', 'Maize', 'Soybean', 'Vegetables'].map((crop) => (
            <TouchableOpacity 
              key={crop}
              onPress={() => setSelectedCrop(crop)}
              className={`px-4 py-2 rounded-full border ${selectedCrop === crop ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-200'}`}
            >
              <Text style={{ fontFamily: selectedCrop === crop ? W.SemiBold : W.Regular, fontSize: 13, color: selectedCrop === crop ? '#059669' : '#64748b' }}>
                {crop}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          onPress={handleFinish}
          className="bg-emerald-600 rounded-2xl py-4 items-center flex-row justify-center mb-4 shadow-sm shadow-emerald-900/20"
        >
          <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#fff', marginRight: 8 }}>Go to Dashboard</Text>
          <CheckCircle2 size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSkip} className="py-4 items-center">
          <Text style={{ fontFamily: W.SemiBold, fontSize: 14, color: '#94a3b8' }}>I'll customize this later</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
