import { useState, useCallback, useEffect } from 'react';
import {
  StyleSheet, FlatList, View, Text, Alert, Pressable, RefreshControl, ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminProductListItem } from '@/components/AdminProductListItem';
import { CategoryFilter } from '@/components/CategoryFilter';
import { SearchBar } from '@/components/SearchBar';
import { Header } from '@/components/Header';
import { SkeletonList } from '@/components/SkeletonCard';
import { useStore } from '@/store/useStore';
import { API_URL } from '@/constants/api';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function ProductsScreen() {
  const router = useRouter();
  const token = useStore((state) => state.token);
  const insets = useSafeAreaInsets();
  
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { filter } = useLocalSearchParams<{ filter: string }>();
  
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Pagination states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let data = response.data?.data || response.data;
      if (!Array.isArray(data)) data = [];
      setCategories(data);
    } catch (err) {
      console.error("Gagal load categories", err);
    }
  }, [token]);

  const fetchProducts = useCallback(async (pageNum: number, isInitial: boolean = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    try {
      const response = await axios.get(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: pageNum,
          per_page: 20,
          category_id: selectedCategory || undefined,
          search: debouncedSearch || undefined,
          filter: filter || undefined
        }
      });
      
      let data = response.data?.data || response.data;
      if (!Array.isArray(data)) data = [];
      
      const meta = response.data?.meta;
      const lastPage = meta?.last_page || 1;
      const total = meta?.total || data.length;
      
      setProducts((prev) => (isInitial ? data : [...prev, ...data]));
      setHasMore(pageNum < lastPage);
      setTotalProducts(total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [token, selectedCategory, debouncedSearch, filter]);

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
      setPage(1);
      setHasMore(true);
      fetchProducts(1, true);
    }, [fetchCategories, fetchProducts])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchCategories();
    setPage(1);
    setHasMore(true);
    fetchProducts(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && !loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProducts(nextPage, false);
    }
  };

  const handleDelete = useCallback(async (id: number) => {
    setIsDeleting(true);
    try {
      await axios.delete(`${API_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(prev => prev.filter(p => p.id !== id));
      setTotalProducts(prev => Math.max(0, prev - 1));
      Alert.alert('Berhasil', 'Produk berhasil dihapus.');
    } catch {
      Alert.alert('Gagal', 'Gagal menghapus produk.');
    } finally {
      setIsDeleting(false);
    }
  }, [token]);

  // FAB bottom aligns to the top of floating BottomNavigation
  const fabBottom = (insets.bottom + 16) + 64 + 16;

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
            {loading ? 'Memuat...' : `${totalProducts} produk`}
          </Text>
        </View>

        {loading ? (
          <SkeletonList count={6} />
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            windowSize={5}
            maxToRenderPerBatch={10}
            initialNumToRender={8}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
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
            ListFooterComponent={
              loadingMore ? (
                <View style={[styles.loadingMore, { paddingBottom: insets.bottom + 100 }]}>
                  <ActivityIndicator size="small" color={Colors.primary} />
                </View>
              ) : (
                <View style={{ height: insets.bottom + 120 }} />
              )
            }
          />
        )}
      </View>

      <Pressable 
        style={({ pressed }) => [styles.fab, { bottom: fabBottom }, pressed && { opacity: 0.8 }]}
        onPress={() => router.push('/products/form')}
      >
        <MaterialIcons name="add" size={28} color="#FFF" />
      </Pressable>

      {isDeleting && (
        <View style={styles.deleteOverlay}>
          <View style={[styles.deleteBox, { backgroundColor: surfaceColor }]}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={[styles.deleteText, { color: textColor }]}>Menghapus produk...</Text>
          </View>
        </View>
      )}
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
    zIndex: 99,
  },
  loadingMore: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  deleteBox: {
    padding: Spacing.xl,
    borderRadius: Radius.card,
    alignItems: 'center',
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  deleteText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginTop: 8,
  },
});
