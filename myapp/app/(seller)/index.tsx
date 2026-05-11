import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Store, Plus, Package, LogOut, ChevronDown, Camera, Star, MessageCircle, Phone } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getUserData, getAuthToken, clearAuthData } from '../../utils/auth';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function SellerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Fertilizers',
    base_price: '',
    image_url: ''
  });
  const [dashboardData, setDashboardData] = useState<any>({ items: [], feedbacks: [], contacts: [], vendor: {} });
  const [showCategories, setShowCategories] = useState(false);
  const categories = ['Fertilizers', 'Seeds', 'Pesticides', 'Equipment'];

  useEffect(() => {
    const loadData = async () => {
      const data = await getUserData();
      if (data) setUser(data);
      
      try {
        const token = await getAuthToken();
        const res = await axios.get('http://192.168.137.181:5000/api/v1/procurement/vendor/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.status === 'success') {
          setDashboardData(res.data.data);
        }
      } catch (err) {
        console.log("Error loading dashboard", err);
      }
    };
    loadData();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true
    });

    if (!result.canceled && result.assets[0].base64) {
      setForm({ ...form, image_url: `data:image/jpeg;base64,${result.assets[0].base64}` });
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await clearAuthData();
        router.replace('/login');
      }}
    ]);
  };

  const handleAddProduct = async () => {
    if (!form.name || !form.base_price) {
      Alert.alert('Error', 'Please enter product name and price');
      return;
    }

    setLoading(true);
    try {
      const token = await getAuthToken();
      const response = await axios.post('http://192.168.137.181:5000/api/v1/procurement/items', form, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.status === 'success') {
        Alert.alert('Success', 'Product added to AgriStore successfully!');
        setForm({ name: '', category: 'Fertilizers', base_price: '', image_url: '' });
        // Refresh dashboard
        const res = await axios.get('http://192.168.137.181:5000/api/v1/procurement/vendor/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.data.status === 'success') setDashboardData(res.data.data);
      } else {
        Alert.alert('Error', response.data.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
      {/* Header */}
      <View className="px-6 py-4 bg-emerald-600 flex-row justify-between items-center rounded-b-3xl shadow-lg shadow-emerald-900/20">
        <View className="flex-row items-center">
          <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-3">
            <Store size={24} color="#fff" />
          </View>
          <View>
            <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#fff' }}>Seller Dashboard</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 12, color: '#ecfdf5' }}>
              Welcome, {user ? user.full_name : 'Seller'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} className="bg-white/20 p-2 rounded-full">
          <LogOut size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* Stats */}
        <View className="flex-row justify-between mb-8 mt-4">
          <View className="bg-white p-5 rounded-2xl w-[48%] shadow-sm shadow-slate-200 border border-slate-100 items-center">
            <Package size={24} color="#0ea5e9" className="mb-2" />
            <Text style={{ fontFamily: W.Black, fontSize: 24, color: '#1e293b' }}>Active</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 12, color: '#64748b' }}>Store Status</Text>
          </View>
          <View className="bg-white p-5 rounded-2xl w-[48%] shadow-sm shadow-slate-200 border border-slate-100 items-center">
            <Store size={24} color="#10b981" className="mb-2" />
            <Text style={{ fontFamily: W.Black, fontSize: 24, color: '#1e293b' }}>Verified</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 12, color: '#64748b' }}>KYC Status</Text>
          </View>
        </View>

        {/* Add Product Form */}
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a', marginBottom: 16 }}>
          Add New Product
        </Text>
        
        <View className="bg-white p-6 rounded-3xl shadow-sm shadow-slate-200 border border-slate-100">
          
          <Text style={{ fontFamily: W.SemiBold, fontSize: 13, color: '#475569', marginBottom: 8 }}>Product Name</Text>
          <TextInput
            style={{ fontFamily: W.Regular, fontSize: 15, color: '#1e293b', backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' }}
            value={form.name}
            onChangeText={(text) => setForm({ ...form, name: text })}
            placeholder="e.g. Premium Urea 50kg"
          />

          <Text style={{ fontFamily: W.SemiBold, fontSize: 13, color: '#475569', marginBottom: 8 }}>Category</Text>
          <TouchableOpacity 
            onPress={() => setShowCategories(!showCategories)}
            className="flex-row items-center justify-between bg-slate-50 p-4 rounded-xl mb-4 border border-slate-200"
          >
            <Text style={{ fontFamily: W.Regular, fontSize: 15, color: '#1e293b' }}>{form.category}</Text>
            <ChevronDown size={20} color="#94a3b8" />
          </TouchableOpacity>
          
          {showCategories && (
            <View className="bg-white border border-slate-200 rounded-xl mb-4 overflow-hidden -mt-2">
              {categories.map((cat, i) => (
                <TouchableOpacity 
                  key={cat}
                  onPress={() => { setForm({ ...form, category: cat }); setShowCategories(false); }}
                  className={`p-4 ${i !== categories.length - 1 ? 'border-b border-slate-100' : ''}`}
                >
                  <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#1e293b' }}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={{ fontFamily: W.SemiBold, fontSize: 13, color: '#475569', marginBottom: 8 }}>Price (₹)</Text>
          <TextInput
            style={{ fontFamily: W.Regular, fontSize: 15, color: '#1e293b', backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' }}
            value={form.base_price}
            onChangeText={(text) => setForm({ ...form, base_price: text })}
            placeholder="e.g. 1200"
            keyboardType="numeric"
          />

          <Text style={{ fontFamily: W.SemiBold, fontSize: 13, color: '#475569', marginBottom: 8 }}>Product Photo</Text>
          <TouchableOpacity 
            onPress={pickImage}
            className="bg-slate-50 border border-dashed border-slate-300 rounded-xl items-center justify-center mb-6 overflow-hidden"
            style={{ height: 120 }}
          >
            {form.image_url ? (
              <Image source={{ uri: form.image_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            ) : (
              <View className="items-center">
                <Camera size={28} color="#94a3b8" className="mb-2" />
                <Text style={{ fontFamily: W.Regular, fontSize: 13, color: '#64748b' }}>Tap to upload photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleAddProduct}
            disabled={loading}
            className="bg-emerald-600 rounded-xl py-4 flex-row justify-center items-center"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Plus size={20} color="#fff" />
                <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#fff', marginLeft: 8 }}>List Product in Store</Text>
              </>
            )}
          </TouchableOpacity>
          
        </View>

        {/* Inquiries */}
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a', marginBottom: 16, marginTop: 32 }}>
          Customer Inquiries
        </Text>
        {dashboardData.contacts?.length === 0 ? (
          <View className="bg-white p-6 rounded-3xl shadow-sm shadow-slate-200 border border-slate-100 items-center">
            <MessageCircle size={32} color="#cbd5e1" className="mb-2" />
            <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#94a3b8' }}>No inquiries yet</Text>
          </View>
        ) : (
          dashboardData.contacts?.map((contact: any, i: number) => (
            <View key={i} className="bg-white p-5 rounded-2xl shadow-sm shadow-slate-200 border border-slate-100 mb-3">
              <View className="flex-row items-center mb-2">
                <Phone size={16} color="#059669" />
                <Text style={{ fontFamily: W.Bold, fontSize: 15, color: '#1e293b', marginLeft: 8 }}>{contact.phone}</Text>
              </View>
              <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#475569' }}>{contact.message}</Text>
              <Text style={{ fontFamily: W.Regular, fontSize: 11, color: '#94a3b8', marginTop: 8 }}>{new Date(contact.date).toLocaleDateString()}</Text>
            </View>
          ))
        )}

        {/* Feedback */}
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a', marginBottom: 16, marginTop: 32 }}>
          Store Feedback
        </Text>
        {dashboardData.feedbacks?.length === 0 ? (
          <View className="bg-white p-6 rounded-3xl shadow-sm shadow-slate-200 border border-slate-100 items-center">
            <Star size={32} color="#cbd5e1" className="mb-2" />
            <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#94a3b8' }}>No reviews yet</Text>
          </View>
        ) : (
          dashboardData.feedbacks?.map((fb: any, i: number) => (
            <View key={i} className="bg-white p-5 rounded-2xl shadow-sm shadow-slate-200 border border-slate-100 mb-3">
              <View className="flex-row items-center mb-2">
                {[1,2,3,4,5].map(star => (
                  <Star key={star} size={16} color={star <= fb.rating ? '#eab308' : '#e2e8f0'} fill={star <= fb.rating ? '#eab308' : 'transparent'} />
                ))}
              </View>
              <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#475569' }}>{fb.comment}</Text>
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}
