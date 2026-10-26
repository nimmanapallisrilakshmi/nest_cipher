import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export interface StepItem {
  number: number;
  title: string;
  status: 'idle' | 'running' | 'done' | 'error';
}

export interface StepProgressProps {
  steps: StepItem[];
  progress: number; // 0 to 100
  statusMessage?: string;
  isVideo?: boolean;
}

export const StepProgress: React.FC<StepProgressProps> = ({
  steps,
  progress,
  statusMessage,
  isVideo = false,
}) => {
  return (
    <View style={styles.container}>
      {isVideo && (
        <View style={styles.videoWarning}>
          <Clock color="#92400e" size={14} />
          <Text style={styles.videoWarningText}>
            CPU-intensive, may take several minutes for large payloads
          </Text>
        </View>
      )}

      <View style={styles.stepsRow}>
        {steps.map((step) => {
          const isDone = step.status === 'done';
          const isRunning = step.status === 'running';
          const isError = step.status === 'error';

          return (
            <View key={step.number} style={styles.stepCol}>
              <View
                style={[
                  styles.stepBadge,
                  isRunning && styles.stepRunning,
                  isDone && styles.stepDone,
                  isError && styles.stepError,
                ]}
              >
                <Text
                  style={[
                    styles.stepBadgeText,
                    (isDone || isRunning || isError) && styles.stepBadgeTextActive,
                  ]}
                >
                  {isDone ? '✓' : step.number}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepTitle,
                  (isRunning || isDone) && styles.stepTitleActive,
                  isError && styles.stepTitleError,
                ]}
                numberOfLines={1}
              >
                {step.title}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.track}>
        <View style={[styles.bar, { width: `${Math.min(100, Math.max(0, progress))}%` }]} />
      </View>

      {statusMessage ? <Text style={styles.statusText}>{statusMessage}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#eaf3f6',
    borderWidth: 1,
    borderColor: '#cbdfe7',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  videoWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 8,
    padding: 8,
    marginBottom: spacing.sm,
  },
  videoWarningText: {
    fontSize: 11,
    color: '#92400e',
    fontWeight: '600',
  },
  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  stepCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  stepBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#cbdfe7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRunning: {
    backgroundColor: colors.blue,
  },
  stepDone: {
    backgroundColor: colors.success,
  },
  stepError: {
    backgroundColor: colors.error,
  },
  stepBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.ink,
  },
  stepBadgeTextActive: {
    color: '#ffffff',
  },
  stepTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    flexShrink: 1,
  },
  stepTitleActive: {
    color: colors.ink,
  },
  stepTitleError: {
    color: colors.error,
  },
  track: {
    height: 6,
    backgroundColor: '#d8e4e9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    height: 6,
    backgroundColor: colors.blue,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    color: colors.ink,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
});
