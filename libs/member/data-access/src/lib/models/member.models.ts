export interface MemberProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  pillowPreference: string;
  dietaryNeeds: string;
  preferredLanguage: string;
  communication: string;
  rememberPreferences: boolean;
  notifyBookingsOrders: boolean;
  sendOccasionalOffers: boolean;
  tier: string;
  tierId: string;
  points: number;
  nextTierPoints: number;
  pointsToNextTier: number;
  memberSince: string;
  referralCode: string;
}

export interface MemberBooking {
  id: string;
  version: number;
  reference: string;
  roomNumber: string;
  roomTitle: string;
  roomSlug: string;
  imageUrl: string;
  datesDisplay: string;
  nights: number;
  guests: string;
  totalAmount: number;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'past' | 'cancelled';
  freeCancellationUntil: string;
  daysUntilStay: number;
  isUpcoming: boolean;
  lastStay?: boolean;
}

export interface MemberOrder {
  id: string;
  roomNumber: string;
  status: 'received' | 'preparing' | 'on_the_way' | 'delivered';
  statusStep: number; // 1 to 4
  estimatedArrival: string;
  itemsSummary: string;
  totalAmount: number;
  paymentMethod: string;
  orderDate: string;
  historicalDescription?: string;
}

export interface MemberReward {
  id: string;
  title: string;
  pointsCost: number;
  canRedeem: boolean;
}

export interface PointsHistoryItem {
  date: string;
  description: string;
  pointsDelta: number;
}

export interface MemberInvoice {
  date: string;
  description: string;
  amount: number;
  status: string;
  downloadUrl?: string;
}

export interface SavedPaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expires: string;
  isDefault: boolean;
}

export interface SavedFavoriteItem {
  id: string;
  category: 'stays' | 'experiences' | 'comparisons';
  title: string;
  subtitle: string;
  imageUrl: string;
  rate?: string;
  link: string;
}

export interface MemberNotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  type: 'booking' | 'order' | 'loyalty' | 'support';
}

export interface TicketMessage {
  id: string;
  sender: 'member' | 'concierge';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportTicketItem {
  id: string;
  subject: string;
  status: 'in_progress' | 'resolved' | 'open';
  lastUpdated: string;
  snippet: string;
  messages: TicketMessage[];
}
