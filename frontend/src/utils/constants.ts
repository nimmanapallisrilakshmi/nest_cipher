import { CarrierImage } from '../types/vault';

export const MAX_FILE_SIZE_BYTES = 20 * 1048576; // 20 MB

export const CARRIER_IMAGES: CarrierImage[] = [
  {
    id: 'c1',
    name: 'Mountain reflection',
    capacityMb: 20,
    imageUrl: 'https://images.pexels.com/photos/2451035/pexels-photo-2451035.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Mount Fuji reflected in a lake with cherry blossoms at dawn.',
  },
  {
    id: 'c2',
    name: 'Still water',
    capacityMb: 12,
    imageUrl: 'https://images.pexels.com/photos/20817306/pexels-photo-20817306.jpeg',
    description: 'Calm water beside a Japanese pagoda and spring blossoms.',
  },
  {
    id: 'c3',
    name: 'Garden crossing',
    capacityMb: 8,
    imageUrl: 'https://images.pexels.com/photos/31402540/pexels-photo-31402540.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Bridge over a pond in a green garden in Kanazawa.',
  },
  {
    id: 'c4',
    name: 'Woodland path',
    capacityMb: 5,
    imageUrl: 'https://images.pexels.com/photos/2070025/pexels-photo-2070025.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Quiet bamboo-lined woodland pathway.',
  },
];

export const CARRIER_VIDEOS: CarrierImage[] = [
  {
    id: 'v1',
    name: 'Ocean Waves (MP4)',
    capacityMb: 100,
    imageUrl: 'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Ocean waves rolling onto the sand (MP4 container).',
  },
  {
    id: 'v2',
    name: 'Urban Drone (MP4)',
    capacityMb: 80,
    imageUrl: 'https://images.pexels.com/photos/374870/pexels-photo-374870.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Drone view of city skyline at twilight (MP4 container).',
  },
  {
    id: 'v3',
    name: 'Forest River (MP4)',
    capacityMb: 60,
    imageUrl: 'https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Gentle stream running through green mossy forest (MP4 container).',
  },
  {
    id: 'v4',
    name: 'Aurora Loop (WebM)',
    capacityMb: 45,
    imageUrl: 'https://images.pexels.com/photos/1938348/pexels-photo-1938348.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Vibrant green northern lights dancing in night sky (WebM container).',
  },
];
