import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { flashcardsService } from '../../services/documents';
import { Flashcard } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_HEIGHT = 280;

interface Props {
  documentId: string;
}

export function FlashcardsTab({ documentId }: Props) {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [animating, setAnimating] = useState(false);

  const flipAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Flip interpolations
  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const frontOpacity = flipAnim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const backOpacity = flipAnim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] });

  useEffect(() => {
    fetchFlashcards();
  }, [documentId]);

  async function fetchFlashcards() {
    setLoading(true);
    const { data } = await flashcardsService.getByDocument(documentId);
    if (data) setFlashcards(data);
    setLoading(false);
  }

  async function generate() {
    setGenerating(true);
    const { data, error } = await flashcardsService.generate(documentId);
    if (data) setFlashcards(data);
    setGenerating(false);
  }

  function flip() {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
    setFlipped(!flipped);
  }

  function navigateTo(nextIndex: number, direction: 'left' | 'right') {
    if (animating) return;
    setAnimating(true);

    const outTo = direction === 'left' ? -SCREEN_WIDTH : SCREEN_WIDTH;
    const inFrom = direction === 'left' ? SCREEN_WIDTH : -SCREEN_WIDTH;

    Animated.timing(slideAnim, {
      toValue: outTo,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      // Reset state for new card
      setIndex(nextIndex);
      setFlipped(false);
      flipAnim.setValue(0);
      slideAnim.setValue(inFrom);

      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start(() => setAnimating(false));
    });
  }

  function goNext() {
    if (index < flashcards.length - 1) {
      navigateTo(index + 1, 'left');
    } else {
      // Start over
      navigateTo(0, 'left');
    }
  }

  function goPrev() {
    if (index > 0) {
      navigateTo(index - 1, 'right');
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (flashcards.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyEmoji}>⚡</Text>
        </View>
        <Text style={styles.emptyTitle}>Generate Flashcards</Text>
        <Text style={styles.emptySubtitle}>
          Create a set of flashcards from your notes to help you memorize key concepts.
        </Text>
        <TouchableOpacity
          style={[styles.generateButton, generating && styles.generateButtonDisabled]}
          onPress={generate}
          disabled={generating}
          activeOpacity={0.85}
        >
          {generating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.generateButtonText}>Generate Flashcards</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  const card = flashcards[index]!;
  const isLast = index === flashcards.length - 1;
  const progress = (index + 1) / flashcards.length;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressLabel}>{index + 1} / {flashcards.length}</Text>
      </View>

      {/* Card */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={flip}
        style={styles.cardWrapper}
      >
        <Animated.View style={[styles.cardSlide, { transform: [{ translateX: slideAnim }] }]}>
          {/* Front face */}
          <Animated.View
            style={[
              styles.card,
              styles.cardFront,
              { opacity: frontOpacity, transform: [{ perspective: 1200 }, { rotateY: frontRotate }] },
            ]}
          >
            <Text style={styles.cardSide}>Question</Text>
            <Text style={styles.cardText}>{card.front}</Text>
            <Text style={styles.tapHint}>tap to reveal answer</Text>
          </Animated.View>

          {/* Back face */}
          <Animated.View
            style={[
              styles.card,
              styles.cardBack,
              { opacity: backOpacity, transform: [{ perspective: 1200 }, { rotateY: backRotate }] },
            ]}
          >
            <Text style={[styles.cardSide, styles.cardSideBack]}>Answer</Text>
            <Text style={[styles.cardText, styles.cardTextBack]}>{card.back}</Text>
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.navButton, index === 0 && styles.navButtonDisabled]}
          onPress={goPrev}
          disabled={index === 0}
          activeOpacity={0.7}
        >
          <ChevronLeft color={index === 0 ? colors.textTertiary : colors.textPrimary} size={22} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.centerButton, flipped && styles.centerButtonAlt]}
          onPress={flipped ? goNext : flip}
          activeOpacity={0.85}
        >
          <Text style={styles.centerButtonText}>
            {isLast && flipped ? 'Start Over' : flipped ? 'Next Card' : 'Reveal Answer'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={goNext}
          activeOpacity={0.7}
        >
          <ChevronRight color={colors.textPrimary} size={22} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyEmoji: {
    fontSize: 28,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: fontSize.md * 1.5,
    marginBottom: spacing.xl,
  },
  generateButton: {
    height: 52,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  generateButtonDisabled: {
    opacity: 0.5,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.brand,
    borderRadius: borderRadius.full,
  },
  progressLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
    minWidth: 40,
    textAlign: 'right',
  },
  cardWrapper: {
    height: CARD_HEIGHT,
    marginBottom: spacing.xl,
  },
  cardSlide: {
    flex: 1,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: CARD_HEIGHT,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  cardFront: {
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderMd,
  },
  cardBack: {
    backgroundColor: colors.brandSubtle,
    borderWidth: 1,
    borderColor: colors.brandBorder,
  },
  cardSide: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
  cardSideBack: {
    color: colors.brand,
  },
  cardText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: fontSize.lg * 1.4,
  },
  cardTextBack: {
    color: colors.textPrimary,
  },
  tapHint: {
    position: 'absolute',
    bottom: spacing.lg,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderMd,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  centerButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonAlt: {
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderMd,
  },
  centerButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
