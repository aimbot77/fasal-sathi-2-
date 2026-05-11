import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, ShoppingCart, Star, Package, Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getAuthToken } from '../../utils/auth';
import axios from 'axios';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function StoreScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [wishlist, setWishlist] = useState<number[]>([]);

  // Vendor interaction state
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [vendorModalVisible, setVendorModalVisible] = useState(false);
  const [ratingForm, setRatingForm] = useState({ rating: '5', comment: '' });
  const [contactForm, setContactForm] = useState({ phone: '', message: '' });
  const [interactionLoading, setInteractionLoading] = useState(false);

  useEffect(() => {
    fetchItems();
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const w = await AsyncStorage.getItem('agristore_wishlist');
      if (w) setWishlist(JSON.parse(w));
    } catch (e) { console.error(e); }
  };

  const toggleWishlist = async (item: any) => {
    try {
      let newWishlist;
      if (wishlist.includes(item.id)) {
        newWishlist = wishlist.filter(id => id !== item.id);
      } else {
        newWishlist = [...wishlist, item.id];
      }
      setWishlist(newWishlist);
      await AsyncStorage.setItem('agristore_wishlist', JSON.stringify(newWishlist));
      
      // We also store the full items array so the wishlist screen doesn't have to fetch them all again, or just the IDs.
      const storedItemsStr = await AsyncStorage.getItem('agristore_wishlist_items') || '[]';
      let storedItems: any[] = JSON.parse(storedItemsStr);
      
      if (!wishlist.includes(item.id)) {
        storedItems.push(item);
      } else {
        storedItems = storedItems.filter(i => i.id !== item.id);
      }
      await AsyncStorage.setItem('agristore_wishlist_items', JSON.stringify(storedItems));

    } catch (e) { console.error(e); }
  };

  const fetchItems = async () => {
    try {
      // Fetch without auth needed for items list usually, but let's use standard call
      const response = await axios.get('http://192.168.137.181:5000/api/v1/procurement/items');
      if (response.data.status === 'success') {
        setItems(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching store items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (item: any) => {
    Alert.alert(
      'Confirm Purchase',
      `Are you sure you want to buy 1 unit of ${item.name} for ₹${item.base_price}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Buy Now', 
          style: 'default',
          onPress: async () => {
            setBuyingId(item.id);
            try {
              const token = await getAuthToken();
              const response = await axios.post('http://192.168.137.181:5000/api/v1/procurement/orders', {
                item_id: item.id,
                quantity: 1,
                address: 'My Farm Location'
              }, {
                headers: { 'Authorization': `Bearer ${token}` }
              });

              if (response.data.status === 'success') {
                Alert.alert('Success', 'Order placed successfully!', [
                  { text: 'View Orders', onPress: () => router.push('/profile/orders') },
                  { text: 'OK', style: 'cancel' }
                ]);
              } else {
                Alert.alert('Error', response.data.message);
              }
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to place order');
            } finally {
              setBuyingId(null);
            }
          }
        }
      ]
    );
  };

  const submitFeedback = async () => {
    if (!ratingForm.rating) return Alert.alert('Error', 'Please provide a rating');
    setInteractionLoading(true);
    try {
      const token = await getAuthToken();
      const res = await axios.post(`http://192.168.137.181:5000/api/v1/procurement/vendors/${selectedVendor.id}/feedback`, ratingForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.status === 'success') {
        Alert.alert('Success', 'Feedback submitted!');
        setRatingForm({ rating: '5', comment: '' });
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setInteractionLoading(false);
    }
  };

  const submitContact = async () => {
    if (!contactForm.phone || !contactForm.message) return Alert.alert('Error', 'Please provide phone and message');
    setInteractionLoading(true);
    try {
      const token = await getAuthToken();
      const res = await axios.post(`http://192.168.137.181:5000/api/v1/procurement/vendors/${selectedVendor.id}/contact`, contactForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.status === 'success') {
        Alert.alert('Success', 'Contact request sent!');
        setContactForm({ phone: '', message: '' });
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to send request');
    } finally {
      setInteractionLoading(false);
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
      {/* Header */}
      <View className="px-6 py-4 bg-white flex-row justify-between items-center border-b border-slate-100 shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <ArrowLeft size={24} color="#0f172a" />
          </TouchableOpacity>
          <Text style={{ fontFamily: W.Black, fontSize: 22, color: '#0f172a' }}>Agri Store</Text>
        </View>
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.push('/store/wishlist')} className="w-10 h-10 bg-rose-50 rounded-full items-center justify-center mr-2">
            <Heart size={20} color="#e11d48" />
          </TouchableOpacity>
          <TouchableOpacity className="w-10 h-10 bg-slate-50 rounded-full items-center justify-center">
            <Search size={20} color="#64748b" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* Banner */}
        <View className="bg-emerald-600 rounded-3xl p-6 mb-6 flex-row items-center justify-between shadow-lg shadow-emerald-900/20">
          <View className="flex-1 pr-4">
            <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#fff' }}>Quality Seeds & Fertilizers</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 12, color: '#ecfdf5', marginTop: 4 }}>
              Direct from verified Fasal Sathi vendors
            </Text>
          </View>
          <ShoppingCart size={48} color="#a7f3d0" />
        </View>

        {/* Categories (Visual only) */}
        <View className="flex-row justify-between mb-8">
          {['Fertilizers', 'Seeds', 'Pesticides', 'Equipment'].map((cat, i) => (
            <View key={i} className="items-center">
              <View className="w-16 h-16 rounded-full bg-white border border-slate-100 items-center justify-center mb-2 shadow-sm shadow-slate-200">
                <Package size={24} color="#059669" />
              </View>
              <Text style={{ fontFamily: W.SemiBold, fontSize: 10, color: '#475569' }}>{cat}</Text>
            </View>
          ))}
        </View>

        {/* Products Grid */}
        <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#0f172a', mb: 4 }}>Top Products</Text>
        
        <View className="flex-row flex-wrap justify-between mt-4">
          {items.map((item) => (
            <View key={item.id} className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-slate-100 shadow-sm shadow-slate-200">
              
              <TouchableOpacity 
                onPress={() => toggleWishlist(item)} 
                className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/80 items-center justify-center shadow-sm"
              >
                <Heart size={16} color={wishlist.includes(item.id) ? '#e11d48' : '#cbd5e1'} fill={wishlist.includes(item.id) ? '#e11d48' : 'none'} />
              </TouchableOpacity>

              {/* Product Image */}
              <View className="w-full h-24 bg-slate-50 rounded-xl items-center justify-center mb-3 overflow-hidden">
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                ) : (
                  <Package size={32} color="#cbd5e1" />
                )}
              </View>
              
              <Text style={{ fontFamily: W.SemiBold, fontSize: 10, color: '#0ea5e9', textTransform: 'uppercase' }}>
                {item.category}
              </Text>
              
              <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#1e293b', marginTop: 4, height: 40 }} numberOfLines={2}>
                {item.name}
              </Text>
              
              <TouchableOpacity 
                className="flex-row items-center mt-2"
                onPress={() => {
                  setSelectedVendor({ id: item.vendor_id, name: item.vendor_name, rating: item.vendor_rating });
                  setVendorModalVisible(true);
                }}
              >
                <Star size={12} color="#f59e0b" fill="#f59e0b" />
                <Text style={{ fontFamily: W.SemiBold, fontSize: 10, color: '#64748b', marginLeft: 4 }}>
                  {item.vendor_rating ? item.vendor_rating.toFixed(1) : '5.0'} • <Text style={{ textDecorationLine: 'underline' }}>{item.vendor_name}</Text>
                </Text>
              </TouchableOpacity>
              
              <View className="flex-row items-center justify-between mt-4">
                <Text style={{ fontFamily: W.Black, fontSize: 16, color: '#059669' }}>
                  ₹{item.base_price}
                </Text>
                <TouchableOpacity 
                  onPress={() => handleBuy(item)}
                  disabled={buyingId === item.id}
                  className="bg-emerald-600 w-8 h-8 rounded-full items-center justify-center"
                >
                  {buyingId === item.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <ShoppingCart size={14} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

      </ScrollView>

      {/* Vendor Modal */}
      <Modal visible={vendorModalVisible} animationType="slide" transparent={true}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 h-[80%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text style={{ fontFamily: W.Black, fontSize: 22, color: '#0f172a' }}>{selectedVendor?.name}</Text>
              <TouchableOpacity onPress={() => setVendorModalVisible(false)} className="bg-slate-100 p-2 rounded-full">
                <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#475569' }}>Close</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Rate Seller */}
              <View className="bg-amber-50 p-5 rounded-2xl border border-amber-100 mb-6">
                <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#b45309', marginBottom: 12 }}>Rate this Seller</Text>
                
                <TextInput 
                  placeholder="Rating (1-5)" 
                  keyboardType="numeric"
                  value={ratingForm.rating}
                  onChangeText={(t) => setRatingForm({...ratingForm, rating: t})}
                  style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 8, fontFamily: W.Regular }}
                />
                <TextInput 
                  placeholder="Your feedback..." 
                  value={ratingForm.comment}
                  onChangeText={(t) => setRatingForm({...ratingForm, comment: t})}
                  style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12, fontFamily: W.Regular }}
                />
                
                <TouchableOpacity onPress={submitFeedback} disabled={interactionLoading} className="bg-amber-500 py-3 rounded-xl items-center">
                  <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#fff' }}>Submit Feedback</Text>
                </TouchableOpacity>
              </View>

              {/* Contact Seller */}
              <View className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 mb-6">
                <Text style={{ fontFamily: W.Bold, fontSize: 16, color: '#047857', marginBottom: 12 }}>Contact Seller</Text>
                
                <TextInput 
                  placeholder="Your Phone Number" 
                  keyboardType="phone-pad"
                  value={contactForm.phone}
                  onChangeText={(t) => setContactForm({...contactForm, phone: t})}
                  style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 8, fontFamily: W.Regular }}
                />
                <TextInput 
                  placeholder="Message (e.g. Can you deliver 50 bags?)" 
                  value={contactForm.message}
                  onChangeText={(t) => setContactForm({...contactForm, message: t})}
                  multiline
                  style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12, fontFamily: W.Regular, height: 80, textAlignVertical: 'top' }}
                />
                
                <TouchableOpacity onPress={submitContact} disabled={interactionLoading} className="bg-emerald-600 py-3 rounded-xl items-center">
                  <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#fff' }}>Send Inquiry</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}
