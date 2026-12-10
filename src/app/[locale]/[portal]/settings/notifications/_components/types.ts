import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Monitor,
  CheckCircle2,
  Circle,
} from "lucide-react";

export interface NotificationRule {
  id: string;
  tenantId: string;
  eventCode: string;
  receiverType: string;
  channel: string;
  templateId?: string | null;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationTemplate {
  id: string;
  tenantId: string;
  code: string;
  titleTemplate: string;
  bodyTemplate: string;
  channel: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/** Khớp RECEIVER_TYPES ở BE. Người nhận luôn là người liên quan tới đối tượng, trừ nhóm quản trị. */
export const receiverTypeLabel: Record<string, string> = {
  RELATED: "Người liên quan (mặc định)",
  ASSIGNED_USER: "Người được giao phụ trách",
  OWNER: "Chủ BĐS liên quan",
  CUSTOMER: "Khách hàng liên quan",
  TEAM_LEADER: "Trưởng nhóm của người phụ trách",
  SALES: "Sales liên quan",
  COLLABORATOR: "CTV liên quan",
  ADMIN: "Quản trị tenant (tất cả)",
  AGENCY_ADMIN: "Agency Admin",
  OPERATOR: "Operator",
  SUPER_ADMIN: "Super Admin",
  ALL_USERS: "Người liên quan (cũ)",
};

export const receiverTypeOptions = Object.keys(receiverTypeLabel).filter((k) => k !== "ALL_USERS").map((k) => ({
  value: k,
  label: receiverTypeLabel[k] ?? k,
}));

export const channelLabel: Record<string, string> = {
  EMAIL: "Email",
  SMS: "SMS",
  PUSH: "Push",
  IN_APP: "Trong App",
};

export const channelOptions = Object.keys(channelLabel).map((k) => ({
  value: k,
  label: channelLabel[k] ?? k,
}));

export const channelIcon: Record<string, typeof Mail> = {
  EMAIL: Mail,
  SMS: MessageSquare,
  PUSH: Smartphone,
  IN_APP: Bell,
};

/** Khớp các event đã đăng ký ở NotificationsService (BE). */
export const eventCodeOptions: { value: string; label: string }[] = [
  { value: "LEAD_CREATED", label: "Lead mới" },
  { value: "LEAD_ASSIGNED", label: "Lead được phân bổ" },
  { value: "LEAD_STATUS_CHANGED", label: "Lead chuyển trạng thái" },
  { value: "LEAD_DISPUTED", label: "Tranh chấp lead" },
  { value: "APPOINTMENT_CREATED", label: "Lịch hẹn mới" },
  { value: "APPOINTMENT_REMINDER", label: "Nhắc lịch hẹn" },
  { value: "DEAL_CREATED", label: "Giao dịch mới" },
  { value: "DEAL_STATUS_CHANGED", label: "Giao dịch chuyển trạng thái" },
  { value: "RESERVATION_CREATED", label: "Yêu cầu giữ chỗ" },
  { value: "PROPERTY_CREATED", label: "BĐS mới tạo" },
  { value: "PROPERTY_SUBMITTED", label: "BĐS gửi duyệt" },
  { value: "PROPERTY_APPROVED", label: "BĐS được duyệt" },
  { value: "PROPERTY_REJECTED", label: "BĐS bị từ chối" },
  { value: "COMMISSION_CALCULATED", label: "Hoa hồng đã tính" },
  { value: "CONTACT_REQUEST_CREATED", label: "Yêu cầu liên hệ từ website" },
];

export function eventCodeLabel(code: string): string {
  return eventCodeOptions.find((o) => o.value === code)?.label ?? code;
}


export { Bell, CheckCircle2, Circle, Monitor };
