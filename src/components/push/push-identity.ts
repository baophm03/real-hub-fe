import { getApiPushIdentity } from "@/lib/api/endpoints/notifications";

export interface PushIdentity {
  enabled: boolean;
  externalId: string;
  token: string | null;
}

/** External ID (= user.id) + JWT Identity Verification do BE cấp (`token` null khi BE chưa bật). */
export async function fetchPushIdentity(): Promise<PushIdentity | null> {
  const res = (await getApiPushIdentity()) as { data?: unknown } | null;
  const payload = (res && typeof res === "object" && "data" in res ? res.data : res) as Partial<PushIdentity> | null;
  if (!payload || typeof payload.externalId !== "string") return null;
  return { enabled: payload.enabled !== false, externalId: payload.externalId, token: payload.token ?? null };
}
