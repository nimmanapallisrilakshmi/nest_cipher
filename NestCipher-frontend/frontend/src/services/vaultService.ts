import { Platform } from 'react-native';
import { api } from './api';
import { ActivityRecord } from '../types';

export const vaultService = {
  /**
   * Upload an asset (file, image, or protected carrier)
   */
  async uploadAsset(
    source: { uri?: string; name?: string; type?: string } | string,
    kind: 'file' | 'image' | 'protected' | 'recovered'
  ): Promise<{ id: string; original_filename: string; size_bytes: number; storage_ref: string }> {
    const formData = new FormData();

    if (typeof source === 'string') {
      // Remote URL or local blob URL
      const response = await fetch(source);
      const blob = await response.blob();
      const filename = source.split('/').pop()?.split('?')[0] || `asset_${Date.now()}.png`;
      const file = new File([blob], filename, { type: blob.type || 'image/png' });
      formData.append('file', file as any);
    } else if (source.uri) {
      if (Platform.OS === 'web') {
        const response = await fetch(source.uri);
        const blob = await response.blob();
        const file = new File([blob], source.name || 'uploaded_file', {
          type: source.type || blob.type || 'application/octet-stream',
        });
        formData.append('file', file as any);
      } else {
        formData.append('file', {
          uri: source.uri,
          name: source.name || 'uploaded_file',
          type: source.type || 'application/octet-stream',
        } as any);
      }
    } else {
      throw new Error('Invalid file source provided');
    }

    formData.append('kind', kind);

    const res = await api.post('/assets/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return res.data;
  },

  /**
   * Encrypt and embed secret file into carrier image
   */
  async protect(fileAssetId: string, imageAssetId: string, passphrase: string, mode: 'basic' | 'advanced' = 'basic') {
    const res = await api.post('/vault/protect', {
      file_asset_id: fileAssetId,
      image_asset_id: imageAssetId,
      passphrase,
      mode,
    });
    return res.data as {
      job_id: string;
      status: string;
      result_asset_id: string;
      mac_value: string;
      created_at: string;
    };
  },

  /**
   * Extract and decrypt secret file from protected carrier image
   */
  async recover(protectedAssetId: string, passphrase: string) {
    const res = await api.post('/vault/recover', {
      protected_asset_id: protectedAssetId,
      passphrase,
    });
    return res.data as {
      job_id: string;
      status: string;
      result_asset_id: string;
      original_filename: string;
      created_at: string;
    };
  },

  /**
   * Download asset file (works on Web via Blob URL)
   */
  async downloadAsset(assetId: string, defaultFilename: string = 'downloaded_file') {
    const response = await api.get(`/assets/${assetId}/download`, {
      responseType: 'blob',
    });

    if (Platform.OS === 'web') {
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', defaultFilename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }
    return true;
  },

  /**
   * Fetch user activity from backend and map to ActivityRecords
   */
  async getActivity(): Promise<ActivityRecord[]> {
    const res = await api.get('/vault/activity');
    const { protect_jobs = [], recover_jobs = [] } = res.data;

    const protectRecords: ActivityRecord[] = protect_jobs.map((job: any) => ({
      __backendId: job.id,
      file_name: `Protected Job #${job.id.substring(0, 8)}`,
      file_size: 'Encrypted',
      carrier_image: 'Carrier PNG',
      protection_date: job.created_at,
      status: job.status === 'completed' ? 'Protected & Verified' : job.status,
      security_key_used: job.mode === 'advanced',
      action_type: 'protect',
      protection_mode: job.mode,
      algorithm: 'AES-256-GCM',
    }));

    const recoverRecords: ActivityRecord[] = recover_jobs.map((job: any) => ({
      __backendId: job.id,
      file_name: `Recovered Job #${job.id.substring(0, 8)}`,
      file_size: 'Decrypted',
      carrier_image: 'Carrier PNG',
      protection_date: job.created_at,
      status: job.status === 'completed' ? 'Recovered Successfully' : 'Failed',
      security_key_used: job.requires_key_verification,
      action_type: 'recover',
      result: job.error_code || 'Success',
    }));

    return [...protectRecords, ...recoverRecords].sort(
      (a, b) => new Date(b.protection_date).getTime() - new Date(a.protection_date).getTime()
    );
  },
};
