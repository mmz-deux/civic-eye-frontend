export type ComplaintCategory =
  | 'Roads & Potholes'
  | 'Waste Management'
  | 'Water Supply'
  | 'Drainage'
  | 'Electrical Problems'
  | 'Environmental Issues';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type ComplaintStage =
  | 'received'
  | 'notified'
  | 'in_progress'
  | 'resolved';

export interface TimelineEntry {
  stage: ComplaintStage;
  title: string;
  timestamp: string;
  description: string;
  completed: boolean;
  active: boolean;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: PriorityLevel;
  statusLabel: 'Received' | 'Notified' | 'In Progress' | 'Resolved';
  stage: ComplaintStage;
  area: string;
  location: string;
  ward: string;
  submittedBy: string;
  submittedByRole: string;
  submittedDate: string;
  submittedDateISO: string;
  department: string;
  officer: string;
  officerPhone: string;
  imageUrl: string;
  reportsCount: number;
  sinceDate: string;
  coordinates: {
    lat: number;
    lng: number;
    /** Percentage position (0-100) on the Visakhapatnam satellite map canvas */
    x: number;
    y: number;
  };
  timeline: TimelineEntry[];
  clusterId?: string;
  isUserSubmitted?: boolean;
}

export interface DuplicateReportMatch {
  id: string;
  complaintId: string;
  title: string;
  description: string;
  area: string;
  category: ComplaintCategory;
  submittedDate: string;
  submittedBy: string;
  similarityScore: number; // Illustrative demo value (0-100)
  sharedSignals: string[];
  imageUrl: string;
}

export interface DuplicateGroup {
  id: string;
  originalComplaintId: string;
  originalTitle: string;
  originalDescription: string;
  originalArea: string;
  originalDate: string;
  originalImage: string;
  category: ComplaintCategory;
  priority: PriorityLevel;
  totalMergedCount: number;
  matches: DuplicateReportMatch[];
}

export interface ComplaintCluster {
  id: string;
  name: string;
  area: string;
  ward: string;
  dominantIssue: ComplaintCategory;
  complaintCount: number;
  priority: PriorityLevel;
  radiusLabel: string;
  lastUpdated: string;
  summary: string;
  linkedComplaintIds: string[];
  coordinates: { x: number; y: number };
}

export interface UserProfile {
  id: string;
  name: string;
  shortName: string;
  username: string;
  email: string;
  phone: string;
  badge: string;
  memberSince: string;
  city: string;
  ward: string;
  creditScore: number;
  rating: number;
  totalRegistered: number;
  rectifiedCount: number;
  avatarUrl: string;
}

export interface FeedbackEntry {
  id: string;
  complaintId: string;
  complaintTitle: string;
  rating: number;
  comment: string;
  date: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  linkTo: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
