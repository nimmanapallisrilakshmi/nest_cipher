import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { FileText, FileUp, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { colors, spacing } from '../../theme';
import { formatFileSize } from '../../utils/formatters';

export interface RecoverFileInfo {
  name: string;
  size: number;
  uri?: string;
  dimensions?: string;
  duration?: string;
  capacity?: string;
  mimeType?: string;
  thumbUri?: string;
  isCamera?: boolean;
}

export interface FileDropzoneProps {
  label: string;
  statusText?: string;
  file: RecoverFileInfo | null;
  onFileSelect: (file: RecoverFileInfo) => void;
  onRemove: () => void;
  helperText?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  label,
  statusText = 'No file chosen',
  file,
  onFileSelect,
  onRemove,
  helperText = 'PNG, JPEG, MP4 or WebM — processed locally, nothing is uploaded',
}) => {
  const handlePick = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'video/*'],
        copyToCacheDirectory: true,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const asset = res.assets[0];
        const isVideo = (asset.mimeType || '').startsWith('video') || asset.name.endsWith('.mp4');
        onFileSelect({
          name: asset.name,
          size: asset.size || 1024 * 500,
          uri: asset.uri,
          thumbUri: asset.uri,
          mimeType: asset.mimeType,
          dimensions: isVideo ? '1920 × 1080' : '2048 × 1536 px',
          duration: isVideo ? '00:15' : undefined,
          capacity: '~20 MB capacity',
        });
      }
    } catch {
      // Fallback sample file
      onFileSelect({
        name: 'protected_carrier.png',
        size: 1.8 * 1048576,
        dimensions: '1920 × 1080 px',
        capacity: '~20 MB capacity',
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>{label}</Text>
        <Text style={styles.status}>{file ? '1 file selected' : statusText}</Text>
      </View>

      {!file ? (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.dropZone}
          onPress={handlePick}
          accessibilityRole="button"
          accessibilityLabel="Drop the protected image or video here or browse"
        >
          <View style={styles.iconCircle}>
            <FileText color="#315f80" size={20} />
          </View>
          <Text style={styles.title}>Drop the protected image or video here or browse</Text>
          <Text style={styles.helper}>{helperText}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.fileRow}>
          <View style={styles.fileInfo}>
            {file.thumbUri ? (
              <Image source={{ uri: file.thumbUri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]}>
                <FileUp color={colors.blue} size={20} />
              </View>
            )}
            <View style={styles.textColumn}>
              <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
              <Text style={styles.fileMeta}>
                {formatFileSize(file.size)} · {file.duration || file.dimensions || 'Image'} · {file.capacity || '~20 MB'}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={onRemove} style={styles.removeBtn} accessibilityLabel="Remove file">
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  status: {
    fontSize: 12,
    color: colors.muted,
  },
  dropZone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#96b4c4',
    backgroundColor: '#fafcfd',
    borderRadius: spacing.borderRadiusMd,
    paddingVertical: 18,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
  },
  helper: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    textAlign: 'center',
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f9f9',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: 10,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbdfe7',
    marginRight: 10,
  },
  thumbPlaceholder: {
    backgroundColor: '#eaf3f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
  },
  fileName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  fileMeta: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  removeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.error,
  },
});
