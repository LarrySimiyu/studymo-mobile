import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { studySessionsService } from '../../services/tasks';
import { StudySession } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { NavHeader } from '../../components/NavHeader';
import { pad } from '../../utils/time';

type Nav = NativeStackNavigationProp<StudyStackParamList, 'Timer'>;

type Mode = 'work' | 'break';

const WORK_MINS = 25;
const BREAK_MINS = 5;

export function TimerScreen() {
  const navigation = useNavigation<Nav>();
  const [mode, setMode] = useState<Mode>('work');
  const [secsLeft, setSecsLeft] = useState(WORK_MINS * 60);
  const [running, setRunning] = useState(false);
  const [session, setSession] = useState<StudySession | null>(null);
  const [elapsedMins, setElapsedMins] = useState(0);
  const [roundsCompleted, setRoundsCompleted] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function startTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecsLeft((s) => {
        if (s <= 1) {
          handlePhaseEnd();
          return 0;
        }
        return s - 1;
      });
      elapsedRef.current += 1 / 60;
      setElapsedMins(Math.floor(elapsedRef.current));
    }, 1000);
  }

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }

  function handlePhaseEnd() {
    stopTimer();
    setRunning(false);
    if (mode === 'work') {
      setRoundsCompleted((r) => r + 1);
      setMode('break');
      setSecsLeft(BREAK_MINS * 60);
    } else {
      setMode('work');
      setSecsLeft(WORK_MINS * 60);
    }
  }

  async function handleStart() {
    if (!session) {
      const { data } = await studySessionsService.start({
        mode: 'pomodoro',
        workMins: WORK_MINS,
        breakMins: BREAK_MINS,
      });
      if (data) setSession(data);
    }
    setRunning(true);
    startTimer();
  }

  function handlePause() {
    stopTimer();
    setRunning(false);
  }

  async function handleEnd() {
    stopTimer();
    setRunning(false);
    if (session) {
      await studySessionsService.end(session.id, {
        totalElapsedMins: Math.floor(elapsedRef.current),
        taskEntries: [],
      }).catch(() => {});
    }
    setSession(null);
    setMode('work');
    setSecsLeft(WORK_MINS * 60);
    elapsedRef.current = 0;
    setElapsedMins(0);
    setRoundsCompleted(0);
    Alert.alert('Session complete', `Great work! You studied for ${Math.floor(elapsedRef.current)} minutes.`);
  }

  function handleReset() {
    stopTimer();
    setRunning(false);
    setMode('work');
    setSecsLeft(WORK_MINS * 60);
  }

  const totalSecs = mode === 'work' ? WORK_MINS * 60 : BREAK_MINS * 60;
  const progress = 1 - secsLeft / totalSecs;
  const mins = Math.floor(secsLeft / 60);
  const secs = secsLeft % 60;

  // Simple circular progress via arc approximation with a border-radius ring
  const RING_SIZE = 220;
  const STROKE = 8;

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title="Study Timer"
        onBack={() => {
          if (running) {
            Alert.alert('End session?', 'This will save your progress and exit.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'End', style: 'destructive', onPress: () => { handleEnd(); navigation.goBack(); } },
            ]);
          } else {
            navigation.goBack();
          }
        }}
      />

      <View style={styles.body}>
        {/* Mode label */}
        <View style={[styles.modeBadge, mode === 'break' && styles.modeBadgeBreak]}>
          <Text style={[styles.modeText, mode === 'break' && styles.modeTextBreak]}>
            {mode === 'work' ? '🎯 Focus' : '☕ Break'}
          </Text>
        </View>

        {/* Timer ring */}
        <View style={[styles.ring, { width: RING_SIZE, height: RING_SIZE }]}>
          <View style={[
            styles.ringFill,
            {
              width: RING_SIZE - STROKE * 2,
              height: RING_SIZE - STROKE * 2,
              borderRadius: (RING_SIZE - STROKE * 2) / 2,
            },
          ]}>
            <Text style={styles.timerDisplay}>{pad(mins)}:{pad(secs)}</Text>
            <Text style={styles.timerSub}>{mode === 'work' ? 'Focus time' : 'Take a break'}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{roundsCompleted}</Text>
            <Text style={styles.statLabel}>Rounds</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{elapsedMins}</Text>
            <Text style={styles.statLabel}>Min studied</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {!running ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={handleStart}>
              <Text style={styles.primaryBtnText}>{session ? 'Resume' : 'Start'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.primaryBtn} onPress={handlePause}>
              <Text style={styles.primaryBtnText}>Pause</Text>
            </TouchableOpacity>
          )}

          {session && (
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleEnd}>
              <Text style={styles.secondaryBtnText}>End Session</Text>
            </TouchableOpacity>
          )}

          {!session && (
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleReset}>
              <Text style={styles.secondaryBtnText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  modeBadge: {
    backgroundColor: colors.brandSubtle,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.brandBorder,
  },
  modeBadgeBreak: {
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderColor: 'rgba(34,197,94,0.35)',
  },
  modeText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.brand },
  modeTextBreak: { color: colors.success },
  ring: {
    borderRadius: 110,
    borderWidth: 8,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFill: {
    backgroundColor: colors.backgroundPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  timerDisplay: {
    fontSize: 52,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  timerSub: { fontSize: fontSize.sm, color: colors.textSecondary },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.xxl,
  },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: fontSize.xl, fontWeight: '700', color: colors.textPrimary },
  statLabel: { fontSize: fontSize.xs, color: colors.textTertiary },
  controls: { gap: spacing.md, width: '100%' },
  primaryBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  primaryBtnText: { fontSize: fontSize.lg, fontWeight: '700', color: '#fff' },
  secondaryBtn: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: { fontSize: fontSize.md, fontWeight: '500', color: colors.textPrimary },
});
