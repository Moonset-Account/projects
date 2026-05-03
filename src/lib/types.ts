export interface WeddingEvent {
  id: number;
  title: string;
  time: string;
  description: string;
  completed: boolean;
  order: number;
}

export interface ShotListItem {
  id: number;
  eventId: number;
  title: string;
  description: string;
  assignee: string;
  completed: boolean;
  notes: string;
  order: number;
}

export interface DeliveryPackage {
  id: number;
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'reviewing' | 'completed';
  downloadUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PhotoItem {
  id: number;
  packageId: number;
  title: string;
  thumbnailUrl: string;
  selectedByClient: boolean;
  retouchStatus: 'original' | 'in_progress' | 'completed';
  notes: string;
  order: number;
}

export interface VersionRecord {
  id: number;
  packageId: number;
  version: string;
  description: string;
  createdAt: string;
  downloadUrl: string | null;
}

export interface Feedback {
  id: number;
  packageId: number;
  rating: number;
  comment: string;
  createdAt: string;
  fromClient: boolean;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatarUrl: string;
}
