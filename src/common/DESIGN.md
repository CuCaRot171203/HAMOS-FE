# HM common components — mandatory usage guide

Read the root `DESIGN.md` and its HAMOS overrides before implementation. This folder implements Apple-inspired Liquid Glass with HAMO$ pale green and 14px text.

## Usage

Import from `src/common/index.ts`. Wrap the application area in `HMProvider` using the current `light` or `dark` mode. Do not add a feature-level ConfigProvider or import raw Ant Design components into pages.

```tsx
import { HMProvider, HMButton, HMCard, HMDrawer } from './common'

<HMProvider theme="light">
  <HMCard>
    <HMButton type="primary" onClick={() => setOpen(true)}>Thêm công việc</HMButton>
  </HMCard>
  <HMDrawer open={open} title="Thêm công việc" onClose={() => setOpen(false)}>
    {/* Compose HMForm and HM fields here. */}
  </HMDrawer>
</HMProvider>
```

## Component inventory

- `HM-Provider.tsx`: Ant ConfigProvider, Vietnamese locale, theme scope and popup placement.
- `HM-Button.tsx`: Ant Button props. All variants use Liquid Glass, a translucent fill and a reflective rim. `type="primary"` is pale green; `type="text"` is quiet; `danger` is destructive. For form submission use `htmlType="submit"`.
- `HM-Card.tsx`: glass Ant Card with shared padding and material. Supply page layout classes only when necessary.
- `HM-Input.tsx`, `HM-TextArea.tsx`: text fields with validation integration.
- `HM-Select.tsx`: typed Select using `options`, `value`, and `onChange(value)`, not native change events.
- `HM-AutoComplete.tsx`: suggestions with free-text input.
- `HM-InputNumber.tsx`: numeric input. Money requires integer VNĐ and explicit bounds.
- `HM-DatePicker.tsx`: a single Dayjs value, default format `DD/MM/YYYY`. Use `picker="month"` for a month or `showTime` for date/time. Serialize at the feature/API boundary.
- `HM-Form.tsx`: Ant Form, `HMForm.Item`, `HMForm.useForm`, and `HMForm.useWatch`. Use vertical layout and explicit validation messages.
- `HM-Drawer.tsx`: responsive right Drawer, glass material, local themed container, `destroyOnHidden`. Default for forms, details and settings.
- `HM-ConfirmDrawer.tsx`: destructive confirmation with loading and error states, using a Drawer rather than a modal.
- `HM-Table.tsx`: generic Ant Table; pass a stable `rowKey`, columns and real data. Pagination defaults off; configure it explicitly when needed.
- `HM-Tag.tsx`, `HM-Alert.tsx`, `HM-Empty.tsx`: themed labels, inline feedback and purposeful empty states.
- `HM-Sidebar.tsx`: compact navigation and a collapse control labeled “Thu gọn” / “Mở rộng”. No logout button or “Không gian của bạn” section label. Keep 24px between the brand lockup and navigation. Reserve a fixed 48px brand row and 36px menu rows in both expanded and collapsed states; labels must not wrap during the width transition so icons stay at the same vertical positions. Parent owns route, permissions and persistence.
- `HM-Topbar.tsx`: compact theme toggle and user avatar/name at the top right. Wrap this group in a compact Liquid Glass capsule that fits its contents, with a translucent fill, thin reflective rim and backdrop blur. Keep it at the top right; no full-width bar or breadcrumbs. The avatar/name is a keyboard-accessible button that calls onAccountClick; the feature owns the account Drawer and logout action.
- `HM-StatCard.tsx`: metric card accepting a ReactNode icon, label, value and note.
- `HM-SectionHeader.tsx`: section label, optional subtitle and navigation link.
- `HM-Icon.tsx`: local SVG set. Extend it instead of adding Unicode icons or duplicate page icon sets.
- `HM-WeatherArt.tsx`: decorative colored SVG weather illustrations (sun, moon, partly-cloudy, cloud, rain, storm, snow). Use adjacent text for the accessible condition. Weather illustrations may use semantic yellow/orange, white/gray, blue rain and teal wind; interactive primary remains HAMO$ green.
- `HM-Tooltip.tsx`: 14px glass Ant Tooltip, triggered by hover and keyboard focus. Required for collapsed sidebar navigation and footer actions; retain `aria-label` on the underlying control.
- `HM-Tabs.tsx`: Ant Tabs with compact glass pill navigation, 14px labels and green selected state. Preserve keyboard tab semantics and local form values when switching panels.

All HM input/select/number/date/text-area controls default to Ant Design's `borderless` variant. Their filled surface changes subtly on focus; do not add nested outlines or double green focus borders. Validation remains visible through field messages. Drawers float 5px from the right, top and bottom edges. Keep outer edge spacing at 5px. Header, subtitle, form fields and footer actions align to a shared 24px horizontal inset (20px on mobile). Body and footer retain compact 5px vertical padding. The header has a 76px minimum height, 16px vertical padding, no bottom divider and a 44px circular glass close button. Do not confuse the 5px outer gap with the roomier internal horizontal padding. Keep the outer wrapper transparent and shadow-free; the rounded glass section is the single visible surface, without a second rectangular border behind it. Use a 62% neutral glass fill with 24px backdrop blur; keep header/body/footer transparent so the material stays continuous. Preserve the opaque fallback for reduced transparency and unsupported browsers.

## Theme ownership

`hm-theme.ts` is the source for colors, 14px text, font stack, Ant Design tokens and semantic CSS variables. `hm-components.css` owns shared materials and shapes. New pages may define layout, not a competing palette, font or component theme.

SF Pro resolves from the user's Apple platform when available. Inter Variable is bundled as the fallback. All text stays 14px; headings use weight 600 and spacing for hierarchy. Primary is `#B5D6A5`, not default blue; on-primary text is `#18251D`.

## Drawer form pattern

The feature owns form values, validation, date serialization and API calls. Keep Cancel and Save in the footer. A Save button outside the form uses `htmlType="submit"` and the form ID. `HMForm.onFinish` runs with validated values.

While saving, disable the form, closing control, Escape and mask closing. Show a loading Save action. Preserve values and show `HMAlert` if the request fails. Close and update consumer state only after persistence succeeds. See `src/pages/dashboard/components/ResourceDrawer.tsx` for the working pattern.

Small calendar/select suggestion overlays are allowed. Do not create modal forms or stack a workflow in another popup. Use `HMConfirmDrawer` instead of `window.confirm`.

## State ownership

Shared account, workspace data, theme and sidebar preferences use Redux Toolkit in `src/store`. Use typed `useAppDispatch` and `useAppSelector` from `src/store/hooks.ts`. Feature consumers dispatch async thunks for loading and mutating workspace data; update only after API success. Logout and session expiration clear private workspace state.

Form drafts, validation and open/closed Drawer state remain local. Dates in Redux are serialized strings, not Dayjs/Date instances. Only theme/sidebar preferences persist; task/finance data is persisted by the backend. Passwords and session cookies never enter Redux state, action arguments, local persistence or DevTools. Login sends credentials directly to the API and dispatches only safe public user details after success.

Dashboard weather is the first overview widget. `src/pages/dashboard/weather/api.ts` owns Open-Meteo requests and WMO mapping; `src/store/weatherSlice.ts` owns the serializable weather cache and request status. Default location is Hanoi, Vietnam, timezone `Asia/Ho_Chi_Minh`, Celsius and km/h. Refresh every 10 minutes while visible; retain last data on failures and ignore stale responses when changing location. Provider details belong in the information Drawer opened by the widget's info button, not a visible attribution line across the widget.

Weather includes six upcoming hourly forecasts, next-hour rain probability, today's UV maximum and sunrise/sunset from the same cached request; missing optional metrics show a dash. The exchange widget uses `HMTabs` for seven-day rates and conversion. Converter drafts stay local and use the latest valid cached reference rates; foreign-to-VND multiplies by that rate and reverse conversion divides. Include the source observation date, support zero/empty input and missing rates, and round only for display. Typing, swapping direction or changing tabs must not create API calls.

## Extension checklist

Before adding UI, inspect and reuse the inventory. Add missing primitives as typed `HM-Name.tsx` files, export them from `index.ts`, and update this guide. Keep common components free of business API calls. Ordinary static text/layout can remain HTML.

Preserve keyboard access, focus, loading/error states, dark mode, reduced motion, reduced transparency and small-screen layouts. Build and test a real consumer after changes to the shared layer.

Market overview uses a single `HMCard` with a 2:1 inner grid: combined stocks/gold/coin table left and green/red heatmap right. Detail buttons and heatmap tiles open live-updating `HMDrawer` details. Use semantic market gain/loss colors only for market indicators; primary actions remain pale green. Binance ticker stream updates coins about once per second, with reconnection and 15-second REST fallback; do not overwrite newer stream quotes with older snapshots or simulate price changes. Stock data remains one-minute candles refreshed every 30 seconds. Public market responses are cached in Redux, never persisted to local storage.

Dashboard navigation paths are `/dashboard`, `/work`, `/timeline`, `/finance`; `pages/dashboard/routes.ts` owns this mapping and migration of old dashboard hash links. `HMSidebar` items accept an explicit `href`. Keep SPA navigation, Back/Forward, focus management and modified-click behavior; avoid remounting the sidebar during section changes.

Charts in asset detail Drawers use `HMLineChart`: SVG, at most 500 points, keyboard/pointer inspection, no chart library. History loads only while a detail Drawer is open, caches by asset, and retains data on failure. Stocks show the latest trading session; coins show 24h at 15-minute resolution plus the latest live price; gold shows seven daily Frankfurter reference prices (distinct from Gold API spot quotes).

Performance: exactly one combined coin WebSocket per overview mount. Buffer latest messages by symbol and flush once per second. Stop socket/retry/watchdog when hidden or unmounted; reconnect with backoff. Skip unchanged quote objects, preserve unchanged table rows, memoize columns/heatmap tiles/charts, and use cell-level update checks. REST coin polling is skipped while the stream is live; stocks/gold still poll their own cached feeds. Do not animate/remount each price update or add blur per heatmap tile; reuse the outer glass surface. Provider/refresh details stay in the info Drawer rather than technical paragraphs in the main UI.

- `HM-LineChart.tsx`: lightweight, memoized SVG line chart with typed `{at,value}` points, 14px axis labels and keyboard/pointer inspection. Use feature-owned APIs for history; keep business data fetching out of common. Drawer portals attach to the themed `.hm-ui` root so nested glass stacking contexts do not place the topbar over a Drawer.

During frontend design work, Vite development defaults to login-free preview (`config/designPreview.ts`); `VITE_DESIGN_PREVIEW=false` restores real login for development tests. Preview task/event/finance edits use the separate in-memory `previewWorkspace` Redux slice and never call protected workspace APIs or mark Redux auth as authenticated. Production builds always disable preview, and backend authorization stays enforced. Keep this development behavior until the user asks to restore login during design work.
