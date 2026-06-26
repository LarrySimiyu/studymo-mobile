import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { documentsService, notesService } from '../../services/documents';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { ArrowLeft } from 'lucide-react-native';

type UploadType = 'pdf' | 'youtube' | 'blank';

interface Props {
  visible: boolean;
  onClose: () => void;
  onUploadComplete: (documentId: string) => void;
}

export function UploadSheet({ visible, onClose, onUploadComplete }: Props) {
  const [type, setType] = useState<UploadType | null>(null);
  const [title, setTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [loading, setLoading] = useState(false);

  function reset() {
    setType(null);
    setTitle('');
    setYoutubeUrl('');
    setLoading(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handlePdf() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'audio/*'],
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const file = result.assets[0];
    if (!file) return;

    setLoading(true);
    const { data, error } = await documentsService.uploadFile(
      { uri: file.uri, name: file.name, type: file.mimeType ?? 'application/pdf' },
      title || file.name.replace(/\.[^.]+$/, '')
    );

    setLoading(false);
    if (error || !data) {
      Alert.alert('Upload failed', error ?? 'Something went wrong');
      return;
    }
    reset();
    onUploadComplete(data.id);
  }

  async function handleYoutube() {
    const url = youtubeUrl.trim();
    if (!url) return;
    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
      Alert.alert('Invalid URL', 'Please enter a valid YouTube URL');
      return;
    }

    setLoading(true);
    const { data, error } = await documentsService.uploadVideo(url, title || 'YouTube Video');
    setLoading(false);

    if (error || !data) {
      Alert.alert('Upload failed', error ?? 'Something went wrong');
      return;
    }
    reset();
    onUploadComplete(data.id);
  }

  async function handleBlank() {
    setLoading(true);
    const { data, error } = await notesService.createBlank(title || undefined);
    setLoading(false);

    if (error || !data) {
      Alert.alert('Failed', error ?? 'Something went wrong');
      return;
    }
    reset();
    onUploadComplete(data.documentId);
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.sheetWrapper}>
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.handle} />

          {!type ? (
            <>
              <Text style={styles.sheetTitle}>Add document</Text>
              <View style={styles.options}>
                <TouchableOpacity style={styles.option} onPress={() => setType('pdf')} activeOpacity={0.7}>
                  <Text style={styles.optionIcon}>📄</Text>
                  <View>
                    <Text style={styles.optionLabel}>PDF or Audio</Text>
                    <Text style={styles.optionDesc}>Upload from your files</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.option} onPress={() => setType('youtube')} activeOpacity={0.7}>
                  <Text style={styles.optionIcon}>🎬</Text>
                  <View>
                    <Text style={styles.optionLabel}>YouTube video</Text>
                    <Text style={styles.optionDesc}>Paste a YouTube link</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.option} onPress={() => setType('blank')} activeOpacity={0.7}>
                  <Text style={styles.optionIcon}>📝</Text>
                  <View>
                    <Text style={styles.optionLabel}>Blank note</Text>
                    <Text style={styles.optionDesc}>Start writing from scratch</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.formHeader}>
                <TouchableOpacity onPress={() => setType(null)} style={styles.backBtn}>
                  <ArrowLeft color={colors.brand} size={20} />
                </TouchableOpacity>
                <Text style={styles.sheetTitle}>
                  {type === 'pdf' ? 'PDF or Audio' : type === 'youtube' ? 'YouTube video' : 'Blank note'}
                </Text>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Title (optional)"
                placeholderTextColor={colors.textTertiary}
                value={title}
                onChangeText={setTitle}
              />

              {type === 'youtube' && (
                <TextInput
                  style={[styles.input, styles.inputMargin]}
                  placeholder="YouTube URL"
                  placeholderTextColor={colors.textTertiary}
                  value={youtubeUrl}
                  onChangeText={setYoutubeUrl}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
              )}

              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={type === 'pdf' ? handlePdf : type === 'youtube' ? handleYoutube : handleBlank}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.submitText}>
                    {type === 'pdf' ? 'Choose file' : 'Upload'}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheetWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheet: {
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderMd,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  options: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionIcon: {
    fontSize: 24,
  },
  optionLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  optionDesc: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  inputMargin: {
    marginTop: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.md,
    height: 52,
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});
