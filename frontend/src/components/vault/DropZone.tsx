import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { FileUp } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { SelectedFile } from '../../types';
import { colors, spacing } from '../../theme';
import { formatFileSize } from '../../utils/formatters';
import { useVaultStore } from '../../store/useVaultStore';

interface DropZoneProps {
  selectedFile: SelectedFile | null;
  onFileSelected: (file: SelectedFile | null) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({ selectedFile, onFileSelected }) => {
  const showToast = useVaultStore((state) => state.showToast);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const fileSize = asset.size || 1024 * 500;
        
        if (fileSize > 20 * 1048576) {
          showToast('Choose a file no larger than 20 MB.');
          return;
        }

        onFileSelected({
          name: asset.name,
          size: fileSize,
          uri: asset.uri,
          type: asset.mimeType,
        });
      }
    } catch {
      // Fallback sample file for demo environments
      onFileSelected({
        name: 'Confidential_Document.pdf',
        size: 2.4 * 1048576,
      });
      showToast('Selected demo document: Confidential_Document.pdf');
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.dropZone} onPress={handlePickDocument}>
      <View style={styles.iconCircle}>
        <FileUp color={colors.blue} size={24} />
      </View>
      <Text style={styles.title}>Tap to select a file</Text>
      <Text style={styles.subtitle}>Any file type · up to 20 MB · metadata only</Text>

      {selectedFile && (
        <View style={styles.selectedBadge}>
          <Text style={styles.selectedText}>
            Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  dropZone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#96b4c4',
    backgroundColor: '#f5f9f9',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.lg,
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: spacing.borderRadiusMd,
    backgroundColor: '#e4eff2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
  },
  selectedBadge: {
    marginTop: spacing.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#e1eef3',
  },
  selectedText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.blue,
  },
});
