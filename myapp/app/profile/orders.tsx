import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, PackageOpen, CheckCircle2, Clock, Truck } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getAuthToken } from '../../utils/auth';
import axios from 'axios';

const W = { 
  Regular: 'Poppins_400Regular', 
  SemiBold: 'Poppins_600SemiBold', 
  Bold: 'Poppins_700Bold', 
  Black: 'Poppins_900Black' 
};

export default function MyOrdersScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = await getAuthToken();
      const response = await axios.get('http://192.168.137.181:5000/api/v1/procurement/orders/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.status === 'success') {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'proposed': 
      case 'payment_pending':
        return { color: '#f59e0b', bg: '#fffbeb', icon: <Clock size={16} color="#f59e0b" />, label: 'Processing' };
      case 'shipment':
        return { color: '#0ea5e9', bg: '#f0f9ff', icon: <Truck size={16} color="#0ea5e9" />, label: 'In Transit' };
      case 'delivered':
      case 'settled':
        return { color: '#10b981', bg: '#ecfdf5', icon: <CheckCircle2 size={16} color="#10b981" />, label: 'Delivered' };
      default:
        return { color: '#64748b', bg: '#f8fafc', icon: <PackageOpen size={16} color="#64748b" />, label: status || 'Unknown' };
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
      <View className="px-6 py-4 bg-white flex-row items-center border-b border-slate-100 shadow-sm">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text style={{ fontFamily: W.Bold, fontSize: 20, color: '#0f172a' }}>My Orders</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row bg-white border-b border-slate-100">
        <TouchableOpacity 
          onPress={() => setActiveTab('active')} 
          className={`flex-1 py-4 items-center border-b-2 ${activeTab === 'active' ? 'border-emerald-600' : 'border-transparent'}`}
        >
          <Text style={{ fontFamily: W.Bold, fontSize: 14, color: activeTab === 'active' ? '#059669' : '#64748b' }}>Active Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setActiveTab('past')} 
          className={`flex-1 py-4 items-center border-b-2 ${activeTab === 'past' ? 'border-emerald-600' : 'border-transparent'}`}
        >
          <Text style={{ fontFamily: W.Bold, fontSize: 14, color: activeTab === 'past' ? '#059669' : '#64748b' }}>Past Orders</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {orders.filter(o => 
          activeTab === 'past' ? 
            ['delivered', 'settled', 'cancelled'].includes(o.status?.toLowerCase()) : 
            !['delivered', 'settled', 'cancelled'].includes(o.status?.toLowerCase())
        ).length === 0 ? (
          <View className="items-center justify-center py-20 mt-10">
            <PackageOpen size={64} color="#cbd5e1" />
            <Text style={{ fontFamily: W.Bold, fontSize: 18, color: '#475569', marginTop: 16 }}>No {activeTab === 'past' ? 'Past' : 'Active'} Orders</Text>
            <Text style={{ fontFamily: W.Regular, fontSize: 14, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>
              {activeTab === 'past' ? 'You have no completed orders yet.' : "Looks like you don't have any active orders right now."}
            </Text>
            {activeTab === 'active' && (
              <TouchableOpacity 
                onPress={() => router.push('/store')}
                className="bg-emerald-600 px-6 py-3 rounded-full mt-8"
              >
                <Text style={{ fontFamily: W.Bold, fontSize: 14, color: '#fff' }}>Go to Store</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          orders.filter(o => 
            activeTab === 'past' ? 
              ['delivered', 'settled', 'cancelled'].includes(o.status?.toLowerCase()) : 
              !['delivered', 'settled', 'cancelled'].includes(o.status?.toLowerCase())
          ).map((order) => {
            const status = getStatusInfo(order.status);
            const date = new Date(order.created_at).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            });

            return (
              <View key={order.id} className="bg-white rounded-2xl p-5 mb-4 border border-slate-100 shadow-sm shadow-slate-200">
                <View className="flex-row justify-between items-start mb-4">
                  <View>
                    <Text style={{ fontFamily: W.SemiBold, fontSize: 12, color: '#64748b' }}>Order #{order.id}</Text>
                    <Text style={{ fontFamily: W.Regular, fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{date}</Text>
                  </View>
                  <View className={`flex-row items-center px-3 py-1.5 rounded-full`} style={{ backgroundColor: status.bg }}>
                    {status.icon}
                    <Text style={{ fontFamily: W.SemiBold, fontSize: 12, color: status.color, marginLeft: 4 }}>
                      {status.label}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center justify-between py-3 border-t border-slate-50">
                  <View className="flex-1 pr-4">
                    <Text style={{ fontFamily: W.Bold, fontSize: 15, color: '#1e293b' }} numberOfLines={1}>
                      {order.item_name}
                    </Text>
                    <Text style={{ fontFamily: W.Regular, fontSize: 13, color: '#64748b', marginTop: 2 }}>
                      Qty: {order.quantity}
                    </Text>
                  </View>
                  <Text style={{ fontFamily: W.Black, fontSize: 16, color: '#059669' }}>
                    ₹{order.total_amount || '--'}
                  </Text>
                </View>

              </View>
            );
          })
        )}

      </ScrollView>
    </SafeAreaView>
  );
}
