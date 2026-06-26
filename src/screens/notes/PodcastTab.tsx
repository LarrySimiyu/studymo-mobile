import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  GestureResponderEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { podcastsService } from '../../services/documents';
import { Podcast, PodcastVoice } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { RotateCcw, RotateCw, Play, Pause } from 'lucide-react-native';

// ─── Constants ────────────────────────────────────────────────────────────────

const LENGTHS = [
  { mins: 5 as const,  label: '5 minutes',  desc: 'Quick overview' },
  { mins: 10 as const, label: '10 minutes', desc: 'Balanced deep-dive' },
  { mins: 15 as const, label: '15 minutes', desc: 'Comprehensive lecture' },
];

const VOICES: { id: PodcastVoice; name: string; description: string; gender: string }[] = [
  { id: 'alloy',   name: 'Alloy',   description: 'Neutral and balanced',     gender: 'Neutral' },
  { id: 'echo',    name: 'Echo',    description: 'Warm and conversational',  gender: 'Male'    },
  { id: 'fable',   name: 'Fable',   description: 'Expressive and dynamic',   gender: 'Male'    },
  { id: 'onyx',    name: 'Onyx',    description: 'Deep and authoritative',   gender: 'Male'    },
  { id: 'nova',    name: 'Nova',    description: 'Energetic and friendly',   gender: 'Female'  },
  { id: 'shimmer', name: 'Shimmer', description: 'Clear and professional',   gender: 'Female'  },
];

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ─── Podcast Player ───────────────────────────────────────────────────────────

function PodcastPlayer({ audioUrl }: { audioUrl: string; title: string }) {
  const player = useAudioPlayer({ uri: audioUrl });
  const status = useAudioPlayerStatus(player);
  const [speed, setSpeed] = useState(1);
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentModeIOS: true });
  }, []);

  useEffect(() => {
    if (status.didJustFinish) {
      player.seekTo(0);
    }
  }, [status.didJustFinish]);

  function togglePlay() {
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  }

  function skip(secs: number) {
    const next = Math.max(0, Math.min(status.duration ?? 0, (status.currentTime ?? 0) + secs));
    player.seekTo(next);
  }

  function seek(evt: GestureResponderEvent) {
    if (!status.duration || !barWidth) return;
    const pct = Math.max(0, Math.min(1, evt.nativeEvent.locationX / barWidth));
    player.seekTo(pct * status.duration);
  }

  function setPlaybackSpeed(s: number) {
    setSpeed(s);
    player.rate = s;
  }

  const position = status.currentTime ?? 0;
  const duration = status.duration ?? 0;
  const progress = duration > 0 ? position / duration : 0;
  const loading = !status.isLoaded;

  return (
    <View style={player.container}>
      {/* Seek bar */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={seek}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={player.seekTrack}
      >
        <View style={[player.seekFill, { width: `${progress * 100}%` }]} />
      </TouchableOpacity>

      {/* Time */}
      <View style={player.timeRow}>
        <Text style={player.time}>{formatTime(position)}</Text>
        <Text style={player.time}>{formatTime(duration)}</Text>
      </View>

      {/* Main controls */}
      <View style={player.controls}>
        <TouchableOpacity style={player.skipButton} onPress={() => skip(-15)} activeOpacity={0.7}>
          <Text style={player.skipText}>-15</Text>
          <RotateCcw color={colors.textSecondary} size={18} />
        </TouchableOpacity>

        <TouchableOpacity style={player.playButton} onPress={togglePlay} activeOpacity={0.85}>
          {isPlaying
            ? <Pause color="#fff" size={22} fill="#fff" />
            : <Play color="#fff" size={22} fill="#fff" />
          }
        </TouchableOpacity>

        <TouchableOpacity style={player.skipButton} onPress={() => skip(15)} activeOpacity={0.7}>
          <Text style={player.skipText}>+15</Text>
          <RotateCw color={colors.textSecondary} size={18} />
        </TouchableOpacity>

        {/* Speed */}
        <View style={player.speedRow}>
          {SPEEDS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[player.speedButton, speed === s && player.speedButtonActive]}
              onPress={() => setPlaybackSpeed(s)}
              activeOpacity={0.7}
            >
              <Text style={[player.speedText, speed === s && player.speedTextActive]}>
                {s}x
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const player = StyleSheet.create({
  loading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  loadingText: { fontSize: fontSize.sm, color: colors.textSecondary },
  container: { paddingTop: spacing.sm },
  seekTrack: {
    height: 4, backgroundColor: colors.border,
    borderRadius: borderRadius.full, overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  seekFill: { height: '100%', backgroundColor: '#fff', borderRadius: borderRadius.full },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  time: { fontSize: fontSize.xs, color: colors.textSecondary, fontVariant: ['tabular-nums'] },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  skipButton: { alignItems: 'center' },
  skipText: { fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: '600', marginBottom: 2 },
  playButton: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  speedRow: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  speedButton: {
    paddingVertical: 4, paddingHorizontal: 6,
    borderRadius: 6, backgroundColor: colors.backgroundInput,
  },
  speedButtonActive: { backgroundColor: '#fff' },
  speedText: { fontSize: fontSize.xs, color: colors.textTertiary, fontWeight: '500' },
  speedTextActive: { color: '#000', fontWeight: '700' },
});

// ─── Podcast Card ─────────────────────────────────────────────────────────────

function PodcastCard({
  podcast,
  onDelete,
}: {
  podcast: Podcast;
  onDelete: (id: string) => void;
}) {
  const voiceName = VOICES.find((v) => v.id === podcast.voice)?.name ?? podcast.voice;
  const date = new Date(podcast.createdAt).toLocaleDateString();

  return (
    <View style={card.container}>
      <View style={card.header}>
        <View style={card.icon}>
          <Text style={card.iconEmoji}>🎙</Text>
        </View>
        <View style={card.meta}>
          <Text style={card.title} numberOfLines={1}>{podcast.title}</Text>
          <Text style={card.sub}>{podcast.lengthMins} min · {voiceName} · {date}</Text>
        </View>
        <TouchableOpacity
          style={card.deleteButton}
          onPress={() => onDelete(podcast.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={card.deleteIcon}>×</Text>
        </TouchableOpacity>
      </View>

      {podcast.status === 'generating' && (
        <View style={card.generatingBanner}>
          <ActivityIndicator size="small" color={colors.warning} />
          <Text style={card.generatingText}>Generating audio… this takes a minute</Text>
        </View>
      )}

      {podcast.status === 'failed' && (
        <View style={card.failedBanner}>
          <Text style={card.failedText}>Generation failed. Please try again.</Text>
        </View>
      )}

      {podcast.status === 'complete' && podcast.audioUrl && (
        <PodcastPlayer audioUrl={podcast.audioUrl} title={podcast.title} />
      )}
    </View>
  );
}

const card = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  icon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.brandSubtle,
    alignItems: 'center', justifyContent: 'center',
  },
  iconEmoji: { fontSize: 18 },
  meta: { flex: 1 },
  title: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  sub: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  deleteButton: { padding: 4 },
  deleteIcon: { fontSize: 20, color: colors.textTertiary },
  generatingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.warningSubtle,
    borderRadius: borderRadius.sm, padding: spacing.sm, marginTop: spacing.xs,
  },
  generatingText: { flex: 1, fontSize: fontSize.sm, color: colors.warning },
  failedBanner: {
    backgroundColor: colors.errorSubtle,
    borderRadius: borderRadius.sm, padding: spacing.sm, marginTop: spacing.xs,
  },
  failedText: { fontSize: fontSize.sm, color: colors.error },
});

// ─── Generate Modal ───────────────────────────────────────────────────────────

function GenerateModal({
  visible,
  documentId,
  onCreated,
  onClose,
}: {
  visible: boolean;
  documentId: string;
  onCreated: () => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [length, setLength] = useState<5 | 10 | 15 | null>(null);
  const [voice, setVoice] = useState<PodcastVoice | null>(null);
  const [generating, setGenerating] = useState(false);

  function reset() {
    setStep(1);
    setLength(null);
    setVoice(null);
    setGenerating(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function generate() {
    if (!length || !voice) return;
    setGenerating(true);
    const { error } = await podcastsService.create(documentId, length, voice);
    setGenerating(false);
    if (error) {
      Alert.alert('Error', error);
      return;
    }
    reset();
    onCreated();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <TouchableOpacity style={modal.backdrop} activeOpacity={1} onPress={handleClose} />
      <SafeAreaView edges={['bottom']} style={modal.sheet}>
        <View style={modal.handle} />

        <View style={modal.modalHeader}>
          <Text style={modal.stepLabel}>Step {step} of 2 — {step === 1 ? 'Choose length' : 'Choose voice'}</Text>
          <TouchableOpacity onPress={handleClose}>
            <Text style={modal.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={modal.scroll}>
          {step === 1 ? (
            <View style={modal.options}>
              {LENGTHS.map((opt) => (
                <TouchableOpacity
                  key={opt.mins}
                  style={[modal.option, length === opt.mins && modal.optionSelected]}
                  onPress={() => setLength(opt.mins)}
                  activeOpacity={0.7}
                >
                  <Text style={[modal.optionLabel, length === opt.mins && modal.optionLabelSelected]}>
                    {opt.label}
                  </Text>
                  <Text style={modal.optionDesc}>{opt.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={modal.options}>
              {VOICES.map((v) => (
                <TouchableOpacity
                  key={v.id}
                  style={[modal.option, modal.voiceOption, voice === v.id && modal.optionSelected]}
                  onPress={() => setVoice(v.id)}
                  activeOpacity={0.7}
                >
                  <View style={modal.voiceRow}>
                    <View>
                      <Text style={[modal.optionLabel, voice === v.id && modal.optionLabelSelected]}>
                        {v.name}
                      </Text>
                      <Text style={modal.optionDesc}>{v.description}</Text>
                    </View>
                    <Text style={modal.genderBadge}>{v.gender}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={modal.footer}>
          {step === 2 && (
            <TouchableOpacity
              style={[modal.backButton, generating && { opacity: 0.4 }]}
              onPress={() => setStep(1)}
              disabled={generating}
              activeOpacity={0.7}
            >
              <Text style={modal.backText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              modal.nextButton,
              (step === 1 ? !length : !voice || generating) && modal.nextButtonDisabled,
            ]}
            onPress={step === 1 ? () => setStep(2) : generate}
            disabled={step === 1 ? !length : !voice || generating}
            activeOpacity={0.85}
          >
            {generating ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={modal.nextText}>{step === 1 ? 'Continue' : 'Generate Podcast'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const modal = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl,
    maxHeight: '80%',
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: colors.borderMd,
    alignSelf: 'center', marginTop: spacing.md,
  },
  scroll: { flex: 1 },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  stepLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  closeText: { fontSize: 18, color: colors.textSecondary, padding: 4 },
  options: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.md },
  option: {
    padding: spacing.md, borderRadius: borderRadius.md,
    borderWidth: 1, borderColor: colors.borderMd,
    backgroundColor: colors.backgroundInput,
  },
  voiceOption: {},
  optionSelected: { borderColor: colors.brand, backgroundColor: colors.brandSubtle },
  optionLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.textSecondary, marginBottom: 2 },
  optionLabelSelected: { color: colors.textPrimary },
  optionDesc: { fontSize: fontSize.sm, color: colors.textTertiary },
  voiceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  genderBadge: { fontSize: fontSize.xs, color: colors.textTertiary, fontWeight: '500' },
  footer: {
    flexDirection: 'row', gap: spacing.sm,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  backButton: {
    flex: 1, height: 52, borderRadius: borderRadius.md,
    borderWidth: 1, borderColor: colors.borderMd,
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontSize: fontSize.md, fontWeight: '600', color: colors.textSecondary },
  nextButton: {
    flex: 2, height: 52, backgroundColor: colors.brand,
    borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center',
  },
  nextButtonDisabled: { opacity: 0.4 },
  nextText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
});

// ─── PodcastTab (main export) ─────────────────────────────────────────────────

interface Props {
  documentId: string;
}

export function PodcastTab({ documentId }: Props) {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchPodcasts();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [documentId]);

  useEffect(() => {
    const hasGenerating = podcasts.some((p) => p.status === 'generating');
    if (hasGenerating) {
      pollRef.current = setInterval(fetchPodcasts, 3000);
    } else {
      if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [podcasts]);

  async function fetchPodcasts() {
    const { data } = await podcastsService.getByDocument(documentId);
    if (data) setPodcasts(data);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    Alert.alert('Delete podcast', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await podcastsService.delete(id);
          setPodcasts((prev) => prev.filter((p) => p.id !== id));
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={tab.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={[tab.content, podcasts.length === 0 && tab.contentEmpty]}
        showsVerticalScrollIndicator={false}
      >
        {podcasts.length === 0 ? (
          <View style={tab.emptyState}>
            <View style={tab.emptyIcon}>
              <Text style={tab.emptyEmoji}>🎙</Text>
            </View>
            <Text style={tab.emptyTitle}>Generate Podcast</Text>
            <Text style={tab.emptySubtitle}>
              Turn your notes into an audio lecture you can listen to anywhere.
            </Text>
            <TouchableOpacity style={tab.generateButton} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
              <Text style={tab.generateButtonText}>Generate Podcast</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TouchableOpacity style={tab.addButton} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
              <Text style={tab.addButtonText}>+ Generate Podcast</Text>
            </TouchableOpacity>
            {podcasts.map((p) => (
              <PodcastCard key={p.id} podcast={p} onDelete={handleDelete} />
            ))}
          </>
        )}
      </ScrollView>

      <GenerateModal
        visible={modalVisible}
        documentId={documentId}
        onCreated={() => { setModalVisible(false); fetchPodcasts(); }}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
}

const tab = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  contentEmpty: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(236,72,153,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg,
  },
  emptyEmoji: { fontSize: 28 },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSize.md * 1.5, marginBottom: spacing.xl },
  generateButton: {
    height: 52, paddingHorizontal: spacing.xl,
    backgroundColor: colors.brand, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  generateButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
  addButton: {
    alignSelf: 'flex-end', marginBottom: spacing.md,
    paddingVertical: spacing.sm, paddingHorizontal: spacing.md,
    backgroundColor: colors.brand, borderRadius: borderRadius.full,
  },
  addButtonText: { fontSize: fontSize.sm, fontWeight: '600', color: '#fff' },
});
