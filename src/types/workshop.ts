export type SessionStatus = 'Available' | 'Almost Full' | 'Fully Booked' | 'Closed';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export type PaymentStatus =
  | 'Unpaid'
  | 'Waiting for Verification'
  | 'Paid'
  | 'Rejected';

export type GalleryCategory =
  | 'Process'
  | 'Creations'
  | 'Atmosphere'
  | 'Behind the Scenes';

export interface Workshop {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  duration: string;
  price: number;
  level: string;
  curriculum: string[];
  facilities: string[];
  isActive: boolean;
  featured: boolean;
  createdAt: string;
}

export interface WorkshopSession {
  id: string;
  workshopId: string;
  sessionName: string;
  date: string; // YYYY-MM-DD
  dayName: string;
  timeRange: string;
  duration: string;
  location: string;
  quota: number;
  isClosed: boolean;
}

export interface Participant {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string; // e.g., INS-260412
  workshopId: string;
  sessionId: string;
  participantId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  participantCount: number;
  pricePerPerson: number;
  totalAmount: number;
  notes: string;
  bookingStatus: BookingStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  bookingCode: string;
  amount: number;
  status: PaymentStatus;
  proofImageUrl: string | null;
  proofFileName: string | null;
  submittedAt: string | null;
  verifiedAt: string | null;
  verificationNote: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  workshopTitle: string;
  quote: string;
  rating: number;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface StudioSettings {
  brandName: string;
  tagline: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  paymentInstructions: string;
  whatsapp: string;
  instagram: string;
  email: string;
  studioAddress: string;
  studioHours: string;
  preparationNotes: string[];
}

export interface StudioDatabase {
  workshops: Workshop[];
  sessions: WorkshopSession[];
  participants: Participant[];
  bookings: Booking[];
  payments: Payment[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  settings: StudioSettings;
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'workshop'
  | 'gallery'
  | 'contact'
  | 'booking'
  | 'participant'
  | 'admin';
