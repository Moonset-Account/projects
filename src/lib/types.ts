export type PackageType = 'BASIC' | 'STANDARD' | 'PREMIUM';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
export type DeliveryStatus = 'PENDING' | 'UPLOADING' | 'DELIVERED';

export interface Package {
  id: string;
  type: PackageType;
  name: string;
  description: string;
  price: number;
  features: string[];
  imageUrl: string | null;
}

export interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  birthDate: Date | null;
  passingDate: Date | null;
  avatarUrl: string | null;
}

export interface Order {
  id: string;
  status: OrderStatus;
  scheduledDate: Date;
  timeSlot: string;
  message: string | null;
  totalPrice: number;
  createdAt: Date;
  pet: Pet;
  package: Package;
  delivery?: Delivery;
  review?: Review;
}

export interface Delivery {
  id: string;
  status: DeliveryStatus;
  description: string | null;
  deliveredAt: Date | null;
  mediaItems: MediaItem[];
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  sortOrder: number;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export interface Memorial {
  id: string;
  title: string;
  content: string | null;
  date: Date;
}

export interface TimeSlot {
  id: string;
  label: string;
  value: string;
  available: boolean;
}
