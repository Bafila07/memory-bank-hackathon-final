export type UserRole = 'patient' | 'guardian';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  dateOfBirth?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Memory {
  id: string;
  patientId: string;
  title: string;
  description: string;
  memoryDate: string;
  mediaType: 'text' | 'image' | 'video' | 'audio';
  mediaUrl?: string;
  mediaThumbnail?: string;
  tags: string[];
  emotion: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  patientId: string;
  title: string;
  description: string;
  reminderTime: string;
  repeatPattern: 'once' | 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'completed' | 'snoozed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  createdBy: string;
  createdAt: string;
}

export interface GuardianPatientLink {
  id: string;
  guardianId: string;
  patientId: string;
  patientName: string;
  relationship: string;
  accessLevel: 'full' | 'view_only';
}
