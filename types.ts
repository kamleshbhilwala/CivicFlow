
export enum ComplaintType {
  ROAD = 'Road Issue / Potholes',
  DRAINAGE = 'Drainage Problem',
  STREET_LIGHT = 'Street Light Not Working',
  WATER = 'Water Supply Issue',
  GARBAGE = 'Garbage / Sanitation',
  OTHER = 'Other'
}

export enum ComplaintLanguage {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  GUJARATI = 'Gujarati',
  MARATHI = 'Marathi',
  PUNJABI = 'Punjabi',
  TAMIL = 'Tamil',
  TELUGU = 'Telugu',
  KANNADA = 'Kannada',
  MALAYALAM = 'Malayalam',
  BENGALI = 'Bengali'
}

export enum ComplaintTemplate {
  NORMAL = 'Normal Complaint',
  URGENT = 'Urgent - Immediate Action',
  REMINDER = 'Reminder / Follow-up'
}

export enum ComplaintStatus {
  DRAFT = 'Draft',
  DOWNLOADED = 'Downloaded',
  SUBMITTED = 'Submitted',
  RESOLVED = 'Resolved'
}

export interface LocationDetails {
  area: string;
  city: string;
  state: string;
  ward?: string;
}

export interface ComplaintData {
  id: string;
  type: ComplaintType;
  dateCreated: string;
  description: string;
  image: string | null; // base64
  generatedLetter: string;

  // New Fields
  locationDetails: LocationDetails;
  language: ComplaintLanguage;
  template: ComplaintTemplate;
  authority: string;
  status: ComplaintStatus;
  signature?: string | null;
}

export interface StepProps {
  data: Partial<ComplaintData>;
  updateData: (updates: Partial<ComplaintData>) => void;
  onBack: () => void;
}

// ADMIN & VIP TYPES

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  VIP_PENDING = 'vip_pending',
  VIP_VERIFIED = 'vip_verified'
}

export enum VIPCategory {
  MLA = 'MLA',
  MAYOR = 'Mayor',
  COMMISSIONER = 'Municipal Commissioner',
  MAMLATDAR = 'Mamlatdar (Class 1 / 2)',
  SARPANCH = 'Sarpanch',
  CORPORATOR = 'Corporator',
  OTHER = 'Other'
}

export enum VerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface VIPDetails {
  category: VIPCategory;
  state: string;
  district: string;
  city: string;
  ward?: string;
  dob: string;
  age: number;
  idProof: string; // Base64
  location: string; // Composite for display (e.g. "City, State")
  submissionDate: string;
  designation?: string; // Keep optional for backward compatibility or generic use
  department?: string;
  contactNumber: string;
}

