// src/screens/PhotoDetailScreen.tsx
// Full photo view with metadata editing

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  Share,
  Dimensions,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useStore } from '../store/useStore';
import { GAME_SYSTEMS, QUICK_TAGS, getFactionsForSystem } from '../data/gameSystems';
import { TagChip } from '../components/UI';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PhotoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { photos, updatePhoto, deletePhoto, toggleFavorite } = useStore();
  const router = useRouter();

  const photo = useMemo(() => photos.find((p) => p.id === id), [photos, id]);
  const [isEditing, setIsEditing] = useState(false);
  const [savedToLibrary, setSavedToLibrary] = useState(false);

  // Edit state
  const [editName, setEditName] = useState('');
  const [editGameSystem, setEditGameSystem] = useState('');
  const [editFaction, setEditFaction] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);

  if (!photo) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Photo not found</Text>
      </View>
    );
  }

  const startEditing = () => {
    setEditName(photo.name);
    setEditGameSystem(photo.gameSystem);
    setEditFaction(photo.faction);
    setEditNotes(photo.notes);
    setEditTags([...photo.tags]);
    setIsEditing(true);
  };

  const saveEdits = () => {
    updatePhoto(photo.id, {
      name: editName,
      gameSystem: editGameSystem,
      faction: editFaction,
      notes: editNotes,
      tags: editTags,
    });
    setIsEditing(false);
  };

  const toggleTag = (tag: string) => {
    setEditTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveToLibrary = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Grant photo library access to save.');
        return;
      }
      await MediaLibrary.saveToLibraryAsync(photo.uri);
      setSavedToLibrary(true);
    } catch {
      Alert.alert('Error', 'Failed to save to photo library.');
    }
  };

  const handleShare = async () => {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(photo.uri);
      }
    } catch {
      Alert.alert('Error', 'Failed to share photo.');
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Photo?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deletePhoto(photo.id);
          router.back();
        },
      },
    ]);
  };

  const dateTaken = new Date(photo.dateTaken);
  const factions = getFactionsForSystem(isEditing ? editGameSystem : photo.gameSystem);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Full image */}
      <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="contain" />

      {/* Info section */}
      <View style={styles.infoSection}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>
              {photo.name || 'Untitled Mini'}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="dice-outline" size={12} color={Colors.textMuted} />
              <Text style={styles.metaText}>{photo.gameSystem}</Text>
              {photo.faction ? (
                <>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.metaText}>{photo.faction}</Text>
                </>
              ) : null}
            </View>
          </View>

          <TouchableOpacity onPress={() => toggleFavorite(photo.id)}>
            <Ionicons
              name={photo.isFavorite ? 'heart' : 'heart-outline'}
              size={26}
              color={photo.isFavorite ? Colors.red : Colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Tags */}
        {photo.tags.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsRow}>
            {photo.tags.map((tag) => (
              <TagChip key={tag} label={tag} small />
            ))}
          </ScrollView>
        )}

        {/* Notes */}
        {photo.notes ? (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes</Text>
            <Text style={styles.notesText}>{photo.notes}</Text>
          </View>
        ) : null}

        {/* Date */}
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.dateText}>
            {dateTaken.toLocaleDateString()} at {dateTaken.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={startEditing} style={[styles.actionBtn, styles.actionBtnPrimary]}>
            <Ionicons name="pencil" size={16} color={Colors.accent} />
            <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Edit Details</Text>
          </TouchableOpacity>

          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={handleSaveToLibrary}
              style={[styles.actionBtn, styles.actionBtnHalf]}
              disabled={savedToLibrary}
            >
              <Ionicons
                name={savedToLibrary ? 'checkmark' : 'download-outline'}
                size={16}
                color={Colors.textPrimary}
              />
              <Text style={styles.actionBtnText}>
                {savedToLibrary ? 'Saved!' : 'Save to Photos'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleShare} style={[styles.actionBtn, styles.actionBtnHalf]}>
              <Ionicons name="share-outline" size={16} color={Colors.textPrimary} />
              <Text style={styles.actionBtnText}>Share</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleDelete} style={[styles.actionBtn, styles.actionBtnDanger]}>
            <Ionicons name="trash-outline" size={16} color={Colors.red} />
            <Text style={[styles.actionBtnText, { color: Colors.red }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit Modal */}
      <Modal visible={isEditing} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.editContainer}>
          <View style={styles.editHeader}>
            <TouchableOpacity onPress={() => setIsEditing(false)}>
              <Text style={styles.editCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.editTitle}>Edit Details</Text>
            <TouchableOpacity onPress={saveEdits}>
              <Text style={styles.editSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.editForm} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Name */}
            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput
              style={styles.textField}
              value={editName}
              onChangeText={setEditName}
              placeholder="e.g., Overlord, Intercessor Squad"
              placeholderTextColor={Colors.textMuted}
            />

            {/* Game System */}
            <Text style={styles.fieldLabel}>Game System</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {GAME_SYSTEMS.filter((s) => s !== 'All').map((system) => (
                <TagChip
                  key={system}
                  label={system}
                  isSelected={editGameSystem === system}
                  onPress={() => setEditGameSystem(system)}
                  small
                />
              ))}
            </ScrollView>

            {/* Faction */}
            {factions.length > 0 ? (
              <>
                <Text style={styles.fieldLabel}>Faction</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  <TagChip
                    label="None"
                    isSelected={editFaction === ''}
                    onPress={() => setEditFaction('')}
                    small
                  />
                  {factions.map((faction) => (
                    <TagChip
                      key={faction}
                      label={faction}
                      isSelected={editFaction === faction}
                      onPress={() => setEditFaction(faction)}
                      small
                    />
                  ))}
                </ScrollView>
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Faction / Army</Text>
                <TextInput
                  style={styles.textField}
                  value={editFaction}
                  onChangeText={setEditFaction}
                  placeholder="e.g., Rebel Alliance, Cabal"
                  placeholderTextColor={Colors.textMuted}
                />
              </>
            )}

            {/* Tags */}
            <Text style={styles.fieldLabel}>Tags</Text>
            <View style={styles.tagsWrap}>
              {QUICK_TAGS.map((tag) => (
                <TagChip
                  key={tag}
                  label={tag}
                  isSelected={editTags.includes(tag)}
                  onPress={() => toggleTag(tag)}
                  small
                />
              ))}
            </View>

            {/* Notes */}
            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              style={[styles.textField, styles.textArea]}
              value={editNotes}
              onChangeText={setEditNotes}
              placeholder="Paint recipes, techniques used, etc."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {
    color: Colors.textMuted,
    fontSize: FontSize.lg,
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    backgroundColor: '#000',
  },
  infoSection: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  metaDot: {
    color: Colors.textMuted,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  notesSection: {
    gap: 4,
  },
  notesLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dateText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surfaceLight,
  },
  actions: {
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceLighter,
  },
  actionBtnPrimary: {
    borderColor: Colors.accentDim,
    backgroundColor: Colors.accentDim,
  },
  actionBtnHalf: {
    flex: 1,
  },
  actionBtnDanger: {
    borderColor: 'rgba(255,68,68,0.2)',
  },
  actionBtnText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  // Edit modal
  editContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  editHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface,
  },
  editCancel: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
  },
  editTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  editSave: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.accent,
  },
  editForm: {
    padding: Spacing.lg,
  },
  fieldLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  textField: {
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  textArea: {
    minHeight: 80,
  },
  chipScroll: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
