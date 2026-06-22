import { useState, useCallback } from 'react';
import {
  StyleSheet, FlatList, View, Text, Alert, Pressable, RefreshControl
} from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { MaterialIcons } from '@expo/vector-icons';

import { AdminProductListItem } from '@/components/AdminProductListItem';
import { CategoryFilter } from '@/components/CategoryFilter';
import { SearchBar } from '@/components/SearchBar';
import { Header } from '@/components/Header';
import { SkeletonGrid } from '@/components/SkeletonCard';
import { useStore } from '@/store/useStore';
import { API_URL } from '@/constants/api';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function ProductsScreen() {
  const router = useRouter();
  const token = useStore((state) => state.token);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { filter } = useLocalSearchParams<{ filter: string }>();
  
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { filter: filter || undefined }
      });
      
      let data = response.data?.data || response.data;
      if (!Array.isArray(data)) data = [];
      
      setProducts(data);
      
      // Extract unique categories from products
      const catsMap = new Map();
      data.forEach((p: any) => {
          if (p.category) {
              catsMap.set(p.category.id, p.category);
          }
      });
      setCategories(Array.from(catsMap.values()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [filter])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const filtered = products.filter((p) => {
    const byCategory = selectedCategory === 0 || p.category_id === selectedCategory || p.category?.id === selectedCategory;
    const bySearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return byCategory && bySearch;
  });

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch {
      Alert.alert('Gagal', 'Gagal menghapus produk');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <Header />

      <View style={styles.searchSection}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari produk..."
        />
      </View>

      <View style={[styles.catWrap, { borderBottomColor: borderColor }]}>
        <CategoryFilter
          categories={categories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.countRow}>
          <Text style={[styles.countText, { color: textSecondary }]}>
            {loading ? 'Memuat...' : `${filtered.length} produk pilihan`}
          </Text>
        </View>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            windowSize={5}
            maxToRenderPerBatch={10}
            initialNumToRender={8}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={[styles.emptyTitle, { color: textColor }]}>Tidak ditemukan</Text>
              </View>
            }
            renderItem={({ item }) => (
              <AdminProductListItem
                product={item}
                onPress={() => router.push(`/products/${item.id}` as any)}
                onEdit={() => router.push(`/products/form?id=${item.id}` as any)}
                onDelete={() => handleDelete(item.id)}
              />
            )}
            ListFooterComponent={<View style={{ height: 100 }} />}
          />
        )}
      </View>

      <Pressable 
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.8 }]}
        onPress={() => router.push('/products/form')}
      >
        <MaterialIcons name="add" size={28} color="#FFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchSection: {
    marginTop: -25,
    zIndex: 10,
  },
  catWrap: {
    backgroundColor: 'transparent',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
  },
  countRow: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  countText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    padding: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
