import {
  Bell,
  Building2,
  CalendarClock,
  Handshake,
  MailCheck,
  Percent,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import type { GetApiNotificationsCategory } from "@/lib/api/models";

type UnknownRecord = Record<string, unknown>;

export interface NotificationItem {
  id: string;
  eventCode: string;
  title: string;
  body?: string;
  createdAt?: string;
  isRead: boolean;
  entityType: string | null;
  entityId: string | null;
  data: UnknownRecord;
}

export const NOTIFICATION_PAGE_SIZE = 20;

export type NotificationAccent = "green" | "yellow" | "blue" | "purple" | "red";

export const notificationCategories: {
  value: GetApiNotificationsCategory;
  label: string;
  accent: NotificationAccent;
  entityTypes: string[];
}[] = [
  { value: "PROPERTY", label: "Bất động sản", accent: "green", entityTypes: ["PROPERTY", "PROPERTY_ASSIGNMENT"] },
  { value: "DEAL", label: "Giao dịch", accent: "yellow", entityTypes: ["DEAL", "COMMISSION"] },
  { value: "APPOINTMENT", label: "Lịch hẹn", accent: "blue", entityTypes: ["APPOINTMENT"] },
  { value: "LEAD", label: "Nguồn KH", accent: "purple", entityTypes: ["LEAD"] },
  { value: "CONTACT", label: "Liên hệ", accent: "red", entityTypes: ["CONTACT_REQUEST"] },
];

export const accentTileClass: Record<NotificationAccent, string> = {
  green: "bg-accent-green text-accent-green-text",
  yellow: "bg-accent-yellow text-accent-yellow-text",
  blue: "bg-accent-blue text-accent-blue-text",
  purple: "bg-accent-purple text-accent-purple-text",
  red: "bg-accent-red text-accent-red-text",
};

export function categoryOfEntity(entityType: string | null) {
  return entityType ? notificationCategories.find((c) => c.entityTypes.includes(entityType)) : undefined;
}

/** Nhóm thông báo hiển thị theo portal — chỉ những nhóm mà role đó có thể phát sinh. */
export const portalCategories: Record<string, GetApiNotificationsCategory[]> = {
  "customer-portal": ["DEAL", "APPOINTMENT"],
  "owner-portal": ["PROPERTY", "DEAL", "APPOINTMENT"],
  "sales-portal": ["PROPERTY", "DEAL", "APPOINTMENT", "LEAD"],
  dashboard: ["PROPERTY", "DEAL", "APPOINTMENT", "LEAD", "CONTACT"],
};

const entityIcons: Record<string, LucideIcon> = {
  PROPERTY: Building2,
  PROPERTY_ASSIGNMENT: Building2,
  DEAL: Handshake,
  COMMISSION: Percent,
  APPOINTMENT: CalendarClock,
  LEAD: UserPlus,
  CONTACT_REQUEST: MailCheck,
};

export function notificationIcon(entityType: string | null): LucideIcon {
  return (entityType && entityIcons[entityType]) || Bell;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: UnknownRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

export function toNotificationItem(item: unknown): NotificationItem | null {
  if (!isRecord(item) || typeof item.id !== "string") return null;
  return {
    id: item.id,
    eventCode: readString(item, "eventCode") ?? "",
    title: readString(item, "title") ?? "Thông báo mới",
    body: readString(item, "body"),
    createdAt: readString(item, "createdAt"),
    isRead: item.readAt != null,
    entityType: readString(item, "entityType") ?? null,
    entityId: readString(item, "entityId") ?? null,
    data: isRecord(item.dataJson) ? item.dataJson : {},
  };
}

/** Đọc 1 thông báo từ envelope `{ data: {...} }` của BE. */
export function extractNotification(value: unknown): NotificationItem | null {
  const item = isRecord(value) && !("id" in value) && isRecord(value.data) ? value.data : value;
  return toNotificationItem(item);
}

/** Đọc danh sách từ envelope `{ data: [...], meta }` của BE. */
export function extractNotificationPage(value: unknown): { items: NotificationItem[]; total: number } {
  const list = isRecord(value) && Array.isArray(value.data) ? value.data : Array.isArray(value) ? value : [];
  const meta = isRecord(value) && isRecord(value.meta) ? value.meta : {};
  const items = list.map(toNotificationItem).filter((n): n is NotificationItem => n !== null);
  return { items, total: typeof meta.total === "number" ? meta.total : items.length };
}

export function extractUnreadByCategory(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  if (isRecord(value.byCategory)) {
    return Object.fromEntries(
      Object.entries(value.byCategory).map(([k, v]) => [k, typeof v === "number" ? v : 0]),
    );
  }
  return isRecord(value.data) ? extractUnreadByCategory(value.data) : {};
}

export function extractUnreadCount(value: unknown): number {
  if (typeof value === "number") return value;
  if (!isRecord(value)) return 0;
  const count = value.count ?? value.unreadCount;
  if (typeof count === "number") return count;
  return isRecord(value.data) ? extractUnreadCount(value.data) : 0;
}

/**
 * Đường dẫn tới đối tượng của thông báo. Cùng một thông báo, mỗi portal có route khác nhau
 * (vd: khách hàng xem BĐS ở trang công khai, xem giao dịch ở "Giao dịch của tôi").
 * Trả về null nếu portal hiện tại không có trang tương ứng.
 */
export function resolveNotificationHref(portal: string, n: NotificationItem): string | null {
  const id = n.entityId;
  const at = (path: string) => `/${portal}${path}`;
  const isCustomer = portal === "customer-portal";

  switch (n.entityType) {
    case "PROPERTY": {
      if (isCustomer) {
        const code = typeof n.data.propertyCode === "string" ? n.data.propertyCode : null;
        return code ? `/${code}` : null;
      }
      return id ? at(`/properties/${id}`) : null;
    }
    case "PROPERTY_ASSIGNMENT":
      return id && !isCustomer ? at(`/my-properties/${id}`) : null;
    case "DEAL":
      if (!id) return null;
      return isCustomer ? at(`/my-deals#deal-${id}`) : at(`/deals/${id}`);
    case "COMMISSION":
      return id && !isCustomer ? at(`/commission/deals/${id}`) : null;
    case "APPOINTMENT":
      return id ? at(`/appointments/${id}`) : null;
    case "LEAD":
      return id && !isCustomer ? at(`/leads/${id}`) : null;
    case "CONTACT_REQUEST":
      return isCustomer ? null : at("/contact-requests");
    default:
      return null;
  }
}

export function formatNotificationTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (diffMinutes < 1) return "Vừa xong";
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;
  if (diffMinutes < 24 * 60 && date.getDate() === new Date().getDate()) {
    return `${Math.floor(diffMinutes / 60)} giờ trước`;
  }
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Nhóm theo ngày: Hôm nay / Hôm qua / Trước đó. */
export function groupByDay(items: NotificationItem[]) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfYesterday = new Date(startOfToday.getTime() - 86_400_000);

  const groups: { label: string; items: NotificationItem[] }[] = [
    { label: "Hôm nay", items: [] },
    { label: "Hôm qua", items: [] },
    { label: "Trước đó", items: [] },
  ];
  for (const item of items) {
    const time = item.createdAt ? new Date(item.createdAt).getTime() : 0;
    const index = time >= startOfToday.getTime() ? 0 : time >= startOfYesterday.getTime() ? 1 : 2;
    groups[index].items.push(item);
  }
  return groups.filter((g) => g.items.length > 0);
}
