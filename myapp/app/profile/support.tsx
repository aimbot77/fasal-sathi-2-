import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, PhoneCall, Mail, MessageSquare, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
};

const FAQS = [
  { question: 'How do I add a new farm?', answer: 'Go to the Dashboard, click on "My Farm" under Quick Actions, and select "Add Farm" to outline your plot on the map.' },
  { question: 'When should I irrigate my crops?', answer: 'The app automatically monitors soil moisture and weather. You will receive a notification when irrigation is recommended.' },
  { question: 'How does the Agri Store work?', answer: 'You can browse products like fertilizers and seeds. Clicking "Buy Now" will process your order and our vendors will contact you for delivery.' },
  { question: 'Is the crop scan accurate?', answer: 'Our AI model is trained on thousands of crop images and provides a highly accurate preliminary diagnosis for common diseases.' },
];

export default function SupportScreen() {
  const router = useRouter();

  const handleCall = () => {
    Linking.openURL('tel:18001234567').catch(() => {
      Alert.alert('Error', 'Unable to open phone dialer');
    });
  };

  const handleEmail = () => {
    Linking.openURL('mailto:support@fasalsathi.com').catch(() => {
      Alert.alert('Error', 'Unable to open email client');
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <View className="px-6 py-4 bg-white flex-row items-center border-b border-slate-100 shadow-sm">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a' }}>Help & Support</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* Contact Cards */}
        <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#0f172a', marginBottom: 16 }}>Contact Us</Text>
        
        <View className="flex-row justify-between mb-8">
          <TouchableOpacity 
            onPress={handleCall}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm shadow-slate-200 flex-1 mr-2 items-center"
          >
            <View className="w-12 h-12 rounded-full bg-emerald-50 items-center justify-center mb-2">
              <PhoneCall size={20} color="#059669" />
            </View>
            <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#1e293b' }}>Call Center</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 10, color: '#64748b', textAlign: 'center', marginTop: 2 }}>
              1800-123-4567
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleEmail}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm shadow-slate-200 flex-1 ml-2 items-center"
          >
            <View className="w-12 h-12 rounded-full bg-blue-50 items-center justify-center mb-2">
              <Mail size={20} color="#0ea5e9" />
            </View>
            <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#1e293b' }}>Email Us</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 10, color: '#64748b', textAlign: 'center', marginTop: 2 }}>
              support@fasalsathi.com
            </Text>
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#0f172a', marginBottom: 16 }}>Frequently Asked Questions</Text>
        
        <View className="bg-white rounded-[24px] border border-slate-100 shadow-sm shadow-slate-200 overflow-hidden">
          {FAQS.map((faq, index) => (
            <View 
              key={index} 
              className={`p-5 ${index !== FAQS.length - 1 ? 'border-b border-slate-50' : ''}`}
            >
              <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#1e293b', marginBottom: 8 }}>
                {faq.question}
              </Text>
              <Text style={{ fontFamily: W.Regular, fontSize: 13, color: '#64748b', lineHeight: 20 }}>
                {faq.answer}
              </Text>
            </View>
          ))}
        </View>

        {/* Live Chat Button */}
        <TouchableOpacity 
          onPress={() => router.push('/chat')}
          className="bg-emerald-600 flex-row items-center justify-center py-4 rounded-2xl mt-8 shadow-sm shadow-emerald-900/20"
        >
          <MessageSquare size={20} color="#ffffff" />
          <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#ffffff', marginLeft: 8 }}>Ask AI Assistant</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
