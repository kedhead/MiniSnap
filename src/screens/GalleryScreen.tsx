// src/screens/GalleryScreen.tsx
// Browse and manage captured miniature photos

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { GAME_SYSTEMS } from '../data/gameSystems';
import { EmptyState, TagChip } from '../components/UI';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const THUMB_SIZE = (SCREEN_WIDTH - 6) / 3;

export default function GalleryScreen() {
  const { photos, selectedGameFilter, setGameFilter, showFavoritesOnly, setShowFavoritesOnly } = useStore();
  const [searchText, setSearchText] = useState('');
  const router = useRouter();

  const filteredPhotos = useMemo(() => {
    let result = [...photos].reverse(); // newest first

    if (showFavoritesOnly) {
      result = result.filter((p) => p.isFavorite);
    }

    if (selectedGameFilter !== 'All') {
      result = result.filter((p) => p.gameSystem === selectedGameFilter);
    }

    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.faction.toLowerCase().includes(q) ||
          p.notes.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return result;
  }, [photos, selectedGameFilter, showFavoritesOnly, searchText]);

  const renderThumbnail = ({ item }: { item: typeof photos[0] }) => (
    <TouchableOpacity
      onPress={() => router.push({ pathname: '/photo/[id]', params: { id: item.id } })}
      activeOpacity={0.8}
    >
      <View style={styles.thumbContainer}>
        <Image source={{ uri: item.uri }} style={styles.thumbImage} />

        {/* Favorite badge */}
        {item.isFavorite && (
          <View style={styles.favBadge}>
            <Ionicons name="heart" size={10} color={Colors.red} />
          </View>
        )}

        {/* Name label */}
        {item.name ? (
          <View style={styles.nameOverlay}>
            <Text style={styles.nameText} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search minis..."
          placeholderTextColor={Colors.textMuted}
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}>
          <Ionicons
            name={showFavoritesOnly ? 'heart' : 'heart-outline'}
            size={20}
            color={showFavoritesOnly ? Colors.red : Colors.textMuted}
          />
        </TouchableOpacity>
        <Text style={styles.countText}>{filteredPhotos.length}</Text>
      </View>

      {/* Game system filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {GAME_SYSTEMS.map((system) => (
          <TagChip
            key={system}
            label={system}
            isSelected={selectedGameFilter === system}
            onPress={() => setGameFilter(system)}
            small
          />
        ))}
      </ScrollView>

      {/* Photo grid */}
      {filteredPhotos.length === 0 ? (
        <EmptyState
          icon="camera-outline"
          title="No Photos Yet"
          subtitle="Capture your first miniature! Tap the Camera tab to get started."
        />
      ) : (
        <FlatList
          data={filteredPhotos}
          renderItem={renderThumbnail}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.lg,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    paddingVertical: 4,
  },
  countText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  filterRow: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  grid: {
    paddingHorizontal: 1,
  },
  thumbContainer: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    margin: 1,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surface,
  },
  favBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  nameText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.white,
  },
});
