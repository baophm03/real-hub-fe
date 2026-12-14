<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# RealHub — Project Context for AI Agents

> **READ THIS BEFORE WRITING ANY CODE.**
> Full business context: `docs/project-context.md` (single source of truth)
> Design system: `design.md` (single source of truth for UI/UX)
> API integration: `README.md`

## What is RealHub?
RealHub là nền tảng hệ sinh thái Bất động sản đa tenant (multi-tenant). Kết nối toàn vòng đời: sản phẩm → khách hàng → lịch hẹn → giao dịch → hoa hồng. Phase 1 = MVP Core, KHÔNG payment.

## Key Rules for AI Agents
1. **Đọc `docs/project-context.md`** trước khi implement bất kỳ feature nào — chứa roles, workflows, selling modes, commission engine, lead protection, visibility matrix, API routes.
2. **Tuân thủ `design.md`** cho mọi UI — Editorial Luxury + Soft Structuralism + Premium Minimalism. Font: Geist + Newsreader + Geist Mono. Color: warm monochrome.
3. **Không hardcode** dynamic fields, workflow states, commission rules, lead statuses — fetch từ API.
4. **Tenant header bắt buộc** (`x-tenant-code`) trên mọi API request trừ public routes.
5. **Permission-based UI** — ẩn/hiện button/menu theo `permissions` array từ `GET /api/users/me`.
6. **Pagination** dùng `limit` + `offset`, không có total count → infinite scroll.
7. **BE tự mask dữ liệu** (phone, price, address) — FE chỉ hiển thị, KHÔNG unmask.
8. **File upload** — `multipart/form-data`, field `file`/`files`, max 50MB, 10 files.
9. **Soft delete** — DELETE chỉ set `status: INACTIVE`.
10. **Auto-refresh token** trên 401 via interceptor.

## 9 Roles Phase 1
GUEST, CUSTOMER, OWNER, SALES, COLLABORATOR (CTV), TEAM_LEADER, AGENCY_ADMIN, OPERATOR, SUPER_ADMIN

## 5 Selling Modes
SELF_SELL, SALES_DISTRIBUTION, HYBRID, INTERNAL_ONLY, MARKETPLACE_PUBLIC

## FE Tech Stack
Next.js 16 App Router + React 18 + Tailwind CSS 4 + Zustand + TanStack Query v5 + React Hook Form + Zod + Lucide React + Recharts + Base UI + react-dropzone + date-fns + Leaflet + Framer Motion + Jodit + next-intl + CASL

## Dev Environment
- API: `http://localhost:3001/api`
- Swagger: `http://localhost:3001/api/docs`
- Tenant code: `DEMO`
- Seed: `admin@demo.realhub.local` / `Admin@123456` (SUPER_ADMIN), `sales@demo.realhub.local` / `Sales@123456` (SALES)

## Notifications (in-app)
- Người nhận do BE quyết định (`real-hub-be/src/modules/notifications/events`): chỉ người **liên quan trực tiếp** tới đối tượng + admin tenant với event giám sát. FE không lọc lại.
- Mỗi thông báo có `entityType` + `entityId`; link đích tính ở FE theo portal: `resolveNotificationHref()` trong `src/components/notifications/notification-utils.ts`. Thêm entityType mới → cập nhật hàm này.
- Header trang công khai cũng có chuông (chỉ khi đã đăng nhập): `NotificationMenu variant="public" portal={…}` — ngoài portal phải truyền `portal` lấy từ role (`getPortalEntry`) vì URL không chứa portal. Nhãn UI dùng namespace i18n `notifications`. Không thêm mục "Thông báo" vào avatar dropdown (tránh trùng chuông).
- Hook dùng chung: `src/components/notifications/use-notifications.ts` (feed infinite, unread count, mở thông báo = đánh dấu đọc + điều hướng). Trang danh sách: `/[portal]/notifications`; mục sidebar có `badge: "notifications"`.

## PWA & Web Push
- PWA: `src/app/manifest.ts`, icon trong `public/icons/`, service worker `public/sw.js` (scope `/`, chỉ cache `/_next/static` + icons + `offline.html`; KHÔNG cache HTML/`/api`), đăng ký ở `PwaRegister` (chỉ production), banner cài đặt `InstallPrompt` (trang public).
- Web Push dùng OneSignal Web SDK v16 (CDN): `src/lib/onesignal.ts` (`initOneSignal`/`withOneSignal` — mọi lệnh chờ init xong), `src/components/push/` (`OneSignalProvider` mount ở locale layout: login/logout theo user, slidedown, làm mới chuông khi có push; `PushSubscriptionCard` trên trang Thông báo).
- Worker OneSignal ở `public/push/onesignal/OneSignalSDKWorker.js` với scope `/push/onesignal/` — KHÔNG đặt ở root/scope `/` (sẽ đè `sw.js` của PWA).
- External ID = `user.id`; JWT Identity Verification lấy từ `GET /api/notifications/push/identity`. Click push → `/[locale]/notifications/[id]` (đánh dấu đã đọc + chuyển tới đối tượng theo portal).
- Env build-time: `NEXT_PUBLIC_ONESIGNAL_APP_ID`, `NEXT_PUBLIC_ONESIGNAL_SAFARI_WEB_ID` (trống → tắt push). SDK chỉ chạy trên origin cấu hình ở OneSignal (https://realhub.vn), localhost sẽ báo "không tải được dịch vụ".
- Zustand v5: selector không được trả về mảng/object mới mỗi lần (vd `s.user?.roles?.map(...)`) → lặp render vô hạn (React #185). Chọn `s.user` rồi tính bên ngoài.

## Dashboard theo role
- `/[portal]` render theo portal: `customer-portal` → `CustomerDashboard`, `owner-portal` → `OwnerDashboard`, `sales-portal` → `SalesDashboard` (API `GET /api/dashboard/{customer|owner|sales}`, chỉ dữ liệu của chính user); `dashboard` → dashboard quản trị.

## API client
- `orval` (`pnpm gen:api`) regenerate toàn bộ `src/lib/api` với `clean: true` — FE và BE có thể lệch nhau, nên kiểm tra `git diff src/lib/api` sau khi gen; nếu kéo theo thay đổi ngoài phạm vi, chỉ gen theo tag cần thiết (`input.filters.tags`) và copy file liên quan.
- Verify FE: `npx tsc --noEmit -p tsconfig.json` (chưa có cấu hình ESLint).
