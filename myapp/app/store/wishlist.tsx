import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ShoppingCart, Heart, Package, Star } from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function WishlistScreen() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [])
  );

  const loadWishlist = async () => {
    try {
      const storedItemsStr = await AsyncStorage.getItem('agristore_wishlist_items');
      if (storedItemsStr) {
        setItems(JSON.parse(storedItemsStr));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (id: number) => {
    try {
      const newItems = items.filter(i => i.id !== id);
      setItems(newItems);
      await AsyncStorage.setItem('agristore_wishlist_items', JSON.stringify(newItems));
      
      const wIds = newItems.map(i => i.id);
      await AsyncStorage.setItem('agristore_wishlist', JSON.stringify(wIds));
    } catch (e) { console.error(e); }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#e11d48" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
      {/* Header */}
      <View className="px-6 py-4 bg-white flex-row items-center border-b border-slate-100 shadow-sm">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={{ fontFamily: W.Black, fontSize: 22, color: '#0f172a' }}>My Wishlist</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {items.length === 0 ? (
          <View className="items-center justify-center py-20 mt-10">
            <Heart size={64} color="#cbd5e1" />
            <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#475569', marginTop: 16 }}>Your Wishlist is Empty</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>
              Save items here so you can easily find them later when you want to buy.
            </Text>
            <TouchableOpacity 
              onPress={() => router.push('/store')}
              className="bg-emerald-600 px-6 py-3 rounded-full mt-8"
            >
              <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#fff' }}>Browse Store</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {items.map((item) => (
              <View key={item.id} className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-slate-100 shadow-sm shadow-slate-200">
                
                <TouchableOpacity 
                  onPress={() => removeFromWishlist(item.id)} 
                  className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/80 items-center justify-center shadow-sm"
                >
                  <Heart size={16} color="#e11d48" fill="#e11d48" />
                </TouchableOpacity>

                <View className="w-full h-24 bg-slate-50 rounded-xl items-center justify-center mb-3">
                  <Package size={32} color="#cbd5e1" />
                </View>
                
                <Text style={{ fontFamily: W.SemiBold, fontSize: 10, color: '#0ea5e9', textTransform: 'uppercase' }}>
                  {item.category}
                </Text>
                
                <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#1e293b', marginTop: 4, height: 40 }} numberOfLines={2}>
                  {item.name}
                </Text>
                
                <View className="flex-row items-center justify-between mt-4">
                  <Text style={{ fontFamily: W.Black, fontSize: 16, color: '#059669' }}>
                    ₹{item.base_price}
                  </Text>
                  {/* Note: Just visual in wishlist for now */}
                  <View className="bg-emerald-50 w-8 h-8 rounded-full items-center justify-center">
                    <ShoppingCart size={14} color="#059669" />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}
