const base = import.meta.env?.VITE_API_URL?.replace(/\/+$/, '') || ''

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) { super(message); this.status = status }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${base}/api${path}`, {
      ...options, credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch {
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng kiểm tra backend và thử lại.', 0)
  }
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(data?.error || 'Không thể xử lý yêu cầu. Vui lòng thử lại.', response.status)
  if (!data) throw new ApiError('Máy chủ không trả về dữ liệu hợp lệ.', response.status)
  return data as T
}

export type User = { id: string; email: string; name: string }
export type Task = { id: string; title: string; notes: string; status: 'todo' | 'doing' | 'done'; priority: 'low' | 'medium' | 'high'; dueDate: string }
export type TimelineEvent = { id: string; title: string; notes: string; startsAt: string; endsAt: string }
export type Transaction = { id: string; title: string; notes: string; type: 'income' | 'expense'; amount: number; date: string; category: string; channelId?: string; campaignId?: string }
export type Workspace = { tasks: Task[]; events: TimelineEvent[]; transactions: Transaction[] }
export type Kind = keyof Workspace
export type Entry = Task | TimelineEvent | Transaction

export type MmoPlatform = 'tiktok' | 'youtube' | 'facebook' | 'shopee' | 'other'
export type MmoChannelStatus = 'active' | 'warming' | 'shadowban' | 'dead'
export type MmoChannel = { id: string; name: string; platform: MmoPlatform; handle: string; niche: string; status: MmoChannelStatus; followers: number; notes: string; createdAt?: string }
export type MmoCampaignType = 'affiliate' | 'adsense' | 'creator_fund' | 'booking' | 'other'
export type MmoCampaignStatus = 'planning' | 'running' | 'paused' | 'ended'
export type MmoCampaign = { id: string; name: string; type: MmoCampaignType; status: MmoCampaignStatus; budgetVnd: number; targetRevenueVnd: number; startDate: string; endDate: string; notes: string; createdAt?: string }
export type MmoAssetKind = 'proxy' | 'account' | 'affiliate_link' | 'prompt' | 'api_key'
export type MmoAssetStatus = 'live' | 'expired' | 'banned'
export type MmoAsset = { id: string; channelId: string | null; kind: MmoAssetKind; label: string; publicMeta: Record<string, string | number | boolean>; hasSecret: boolean; status: MmoAssetStatus; expiresAt: string; notes: string; createdAt?: string }
export type MmoPnlBucket = { income: number; expense: number; net: number; roiPercent: number | null; count: number }
export type MmoPnlResponse = { summary: MmoPnlBucket; byChannel: Record<string, MmoPnlBucket>; byCampaign: Record<string, MmoPnlBucket> }

export type ContentStage = 'idea' | 'sourcing' | 'editing' | 'scheduled' | 'published'
export type ContentPriority = 'low' | 'medium' | 'high'
export type ContentItem = {
  id: string
  channelId: string | null
  campaignId: string | null
  title: string
  hook: string
  script: string
  sourceUrl: string
  outputUrl: string
  stage: ContentStage
  priority: ContentPriority
  scheduledAt: string
  publishedUrl: string
  tags: string[]
  createdAt?: string
}

export type VideoAspectRatio = 'original' | '9:16' | '16:9'
export type VideoJobStatus = 'queued' | 'downloading' | 'processing' | 'done' | 'failed' | 'canceled' | 'expired'
export type VideoJobOptions = {
  aspectRatio: VideoAspectRatio
  speed: number
  muteOriginal: boolean
  trimStart?: number
  trimEnd?: number
}
export type VideoJob = {
  id: string
  contentItemId: string | null
  presetId: string | null
  sourceUrl: string
  options: VideoJobOptions
  status: VideoJobStatus
  progress: number
  attempts: number
  maxAttempts: number
  hasOutput: boolean
  outputMeta: { sizeBytes?: number }
  errorMessage: string
  expiresAt: string | null
  createdAt?: string
}
export type VideoPreset = { id: string; name: string; options: VideoJobOptions; createdAt?: string }
export type VideoIntegration = { key: string; label: string; category: 'local_tool' | 'api_key'; configured: boolean; envName: string; note: string }

export type AutomationTriggerType = 'rss_feed' | 'schedule' | 'video_job_done' | 'webhook'
export type AutomationActionType = 'create_video_job' | 'create_content_card' | 'create_task' | 'notify_telegram' | 'notify_discord'
export type AutomationRule = {
  id: string
  name: string
  enabled: boolean
  triggerType: AutomationTriggerType
  triggerConfig: Record<string, string | number | boolean>
  actionType: AutomationActionType
  actionConfig: Record<string, string | number | boolean>
  lastRunAt: string | null
  createdAt?: string
}
export type AutomationLog = { id: string; ruleId: string; status: 'success' | 'error'; summary: string; createdAt: string }

async function list<T>(kind: Kind): Promise<T[]> {
  const items: T[] = []
  let offset: number | null = 0
  do {
    const page: { items: T[]; nextOffset: number | null } = await api(`/workspace/${kind}?offset=${offset}`)
    items.push(...page.items)
    offset = page.nextOffset
  } while (offset !== null)
  return items
}
export async function loadWorkspace(): Promise<Workspace> {
  const [tasks, events, transactions] = await Promise.all([list<Task>('tasks'), list<TimelineEvent>('events'), list<Transaction>('transactions')])
  return { tasks, events, transactions }
}
