export interface ActivityRecord {
  __backendId: string;
  file_name: string;
  file_size: string;
  carrier_image: string;
  protection_date: string;
  status: string;
  security_key_used: boolean;
  action_type: 'protect' | 'share' | 'recover' | 'auth_signin' | 'auth_signup' | 'auth_signout';
  protection_mode?: 'basic' | 'advanced';
  carrier_type?: 'image' | 'video';
  algorithm?: string;
  result?: string;
}

export interface CarrierImage {
  id: string;
  name: string;
  capacityMb: number;
  imageUrl: string;
  description: string;
}

export interface SelectedFile {
  name: string;
  size: number;
  uri?: string;
  type?: string;
}
