import type { ChartPoint } from "../types";

export interface DashboardPropertyCard {
  id: string;
  propertyCode: string;
  title: string;
  transactionType: string;
  price: string | null;
  priceUnit: string | null;
  area: number | null;
  areaUnit: string | null;
  district: { name: string } | null;
  province: { name: string } | null;
  coverUrl: string | null;
}

export interface DashboardPerson {
  id: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
}

export interface DashboardAppointment {
  id: string;
  title: string;
  type: string;
  status: string;
  scheduledAt: string;
  locationText?: string | null;
  property?: { id: string; title: string; propertyCode?: string } | null;
  assignedUser?: DashboardPerson | null;
  customer?: { id: string; fullName: string | null } | null;
}

export interface DashboardDeal {
  id: string;
  dealCode: string;
  status: string;
  transactionType?: string;
  expectedValue?: string | null;
  finalValue?: string | null;
  updatedAt: string;
  property?: { id: string; title: string; propertyCode?: string } | null;
  salesUser?: DashboardPerson | null;
}

export interface CustomerDashboardData {
  kpis: {
    favorites: number;
    activeNeeds: number;
    upcomingAppointments: number;
    activeDeals: number;
    consultations: { total: number; pending: number };
  };
  nextAppointment: DashboardAppointment | null;
  upcomingAppointments: DashboardAppointment[];
  activeDeals: DashboardDeal[];
  assignedSales: DashboardPerson | null;
  recentFavorites: DashboardPropertyCard[];
  suggestions: DashboardPropertyCard[];
}

export interface OwnerDashboardData {
  month: { label: string };
  kpis: {
    totalProperties: number;
    published: number;
    pendingReview: number;
    rejected: number;
    contactsThisMonth: number;
    unreadContacts: number;
    upcomingViewings: number;
    activeDeals: number;
  };
  byVerification: ChartPoint[];
  byPublication: ChartPoint[];
  contactsTrend: ChartPoint[];
  needsAttention: { id: string; propertyCode: string; title: string; verificationStatus: string; updatedAt: string }[];
  upcomingViewings: { id: string; title: string; scheduledAt: string; status: string; property: { id: string; title: string } | null }[];
  recentDeals: { id: string; dealCode: string; status: string; updatedAt: string; property: { id: string; title: string } | null }[];
}

export interface SalesDashboardData {
  month: { label: string };
  kpis: {
    newLeads: number;
    openLeads: number;
    expiringLeads: number;
    referredLeads: number;
    todayAppointments: number;
    activeDeals: number;
    successThisMonth: number;
    commissionPending: string;
    commissionConfirmedThisMonth: string;
  };
  leadsByStatus: ChartPoint[];
  dealsByStatus: ChartPoint[];
  successTrend: ChartPoint[];
  schedule: DashboardAppointment[];
  expiringLeads: { id: string; leadCode: string; status: string; protectionUntil: string; customer: { fullName: string | null } | null }[];
  recentLeads: {
    id: string;
    leadCode: string;
    status: string;
    source: string;
    createdAt: string;
    customer: { fullName: string | null } | null;
    property: { title: string } | null;
  }[];
}

/** Đọc `data` từ envelope `{ success, data }` của BE. */
export function unwrap<T>(raw: unknown): T | undefined {
  return (raw as { data?: T } | undefined)?.data;
}
