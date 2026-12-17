// Everything the UI asks of the Rust side. Outside Tauri (a plain browser preview) the calls are
// answered by the mock in ./mock.ts, so the UI can be worked on without a build.

import type { UnlistenFn } from "@tauri-apps/api/event";
import { mock } from "./mock";

export interface DriveInfo {
  root: string;
  label: string;
  total: number;
  free: number;
  isSystem: boolean;
}

export interface ScanProgress {
  files: number;
  dirs: number;
  bytes: number;
  current: string;
}

export interface CategoryStat {
  id: CategoryId;
  bytes: number;
}

export interface ScanSummary {
  root: string;
  total: number;
  free: number;
  scanned: number;
  files: number;
  dirs: number;
  deniedDirs: number;
  elapsedMs: number;
  cancelled: boolean;
  scannedAt: number;
  categories: CategoryStat[];
}

/** One item of the space map or its list: a folder, a big file, or a folder's leftovers. */
export interface TreeItem {
  name: string;
  path: string;
  kind: "dir" | "file" | "rest";
  size: number;
  files: number;
  /** Newest file under a folder, or the file's own last change, as Unix seconds. */
  modified: number;
  denied: boolean;
  /** Bytes by kind of file (src/filetypes.ts). */
  types: number[];
  hasChildren: boolean;
  /** Still being scanned (only in the map drawn while a scan runs). */
  live?: boolean;
  children?: TreeItem[];
}

/** A folder or file found by a search or the stale-folders list. */
export interface Hit {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  files: number;
  modified: number;
  types: number[];
}

export interface SearchQuery {
  text?: string;
  kind?: number | null;
  ext?: string | null;
  minSize?: number;
  /** Nothing changed since this Unix time. */
  olderThan?: number | null;
  only?: "dirs" | "files" | null;
  under?: string | null;
}

export interface ExtStat {
  ext: string;
  kind: number;
  bytes: number;
  files: number;
}

export interface PathActions {
  allowed: boolean;
  reason: string | null;
}

export interface LargeFile {
  path: string;
  name: string;
  size: number;
  modified: number;
}

export type Risk = "safe" | "caution" | "review";
export type Group = "system" | "dev" | "app" | "review" | "guide";

export interface Detail {
  label: string;
  path: string;
  size: number;
}

export interface CleanItem {
  id: string;
  group: Group;
  title: string;
  desc: string;
  risk: Risk;
  size: number;
  files: number;
  selected: boolean;
  guideOnly: boolean;
  /** Each place in `details` is ticked on its own, instead of the item as a whole. */
  pickable: boolean;
  needsAdmin: boolean;
  note: string | null;
  details: Detail[];
}

/** How this copy was installed: the setup program updates itself; the others are told how. */
export type InstallKind = "installer" | "portable" | "scoop";

export interface UpdateInfo {
  version: string;
  current: string;
  /** Release notes, Markdown as on the release page. */
  notes: string;
  kind: InstallKind;
}

export interface UpdateProgress {
  downloaded: number;
  total: number | null;
  /** Downloaded and verified; the installer is starting and DiskMate is about to close. */
  installing: boolean;
}

export interface Outcome {
  freed: number;
  removedFiles: number;
  skippedFiles: number;
  error: string | null;
}

/** A move's outcome, plus the paths that actually left. */
export interface MoveOutcome extends Outcome {
  moved: string[];
}

export interface CleanResult {
  id: string;
  title: string;
  outcome: Outcome;
}

export interface AnalyzeProgress {
  done: number;
  total: number;
  current: string;
}

export interface CleanProgress {
  id: string;
  done: number;
  total: number;
}

export type AppTag = "runtime" | "driver" | "dev" | "store" | "user";

export interface AppInfo {
  id: string;
  name: string;
  version: string;
  publisher: string;
  kind: "win32" | "store";
  installDate: string | null;
  installLocation: string | null;
  estimatedSize: number;
  installSize: number | null;
  dataSize: number | null;
  dataDirs: Detail[];
  lastUsed: number | null;
  tags: AppTag[];
  measured: boolean;
}

export interface AppMeasured {
  id: string;
  installSize: number | null;
  dataSize: number;
  dataDirs: Detail[];
  lastUsed: number | null;
}

export interface UninstallResult {
  id: string;
  removed: boolean;
  error: string | null;
  leftovers: Detail[];
}

export interface FolderChange {
  path: string;
  before: number | null;
  after: number | null;
  delta: number;
}

export interface ScanDiff {
  baseAt: number;
  currentAt: number;
  usedDelta: number;
  categories: { id: CategoryId; before: number; after: number; delta: number }[];
  grew: FolderChange[];
  shrank: FolderChange[];
}

export type DownloadKind = "installer" | "archive" | "image" | "video" | "document" | "folder" | "other";
export type DownloadGroup = "installed" | "extracted" | "copy" | "stale" | "other";

export interface DownloadItem {
  path: string;
  name: string;
  size: number;
  modified: number;
  isDir: boolean;
  kind: DownloadKind;
  group: DownloadGroup;
  reason: string | null;
}

export interface DupeGroup {
  id: string;
  name: string;
  size: number;
  files: { path: string; modified: number }[];
  wasted: number;
}

export interface DupeProgress {
  phase: "walk" | "compare";
  files: number;
  hashedBytes: number;
  toHashBytes: number;
}

export interface MoveCandidate {
  id: string;
  title: string;
  desc: string;
  path: string;
  size: number;
  method: "junction" | "knownFolder";
  group: "app" | "dev" | "system" | "project";
  blockers: string[];
  movedTo: string | null;
  /** False when `size` is not known yet (the quick status check does not measure). */
  measured: boolean;
  /** When `size` comes from a disk scan: when that scan was taken (Unix seconds). */
  scannedAt?: number | null;
}

export interface MoveProgress {
  id: string;
  phase: "copy" | "verify" | "switch" | "cleanup";
  done: number;
  total: number;
}

export interface MoveDone {
  id: string;
  ok: boolean;
  error: string | null;
}

export interface StartupItem {
  id: string;
  name: string;
  command: string;
  path: string | null;
  publisher: string | null;
  icon: string | null;
  source: "registry" | "folder" | "store";
  /** Registered for every user: changing it needs administrator rights. */
  allUsers: boolean;
  enabled: boolean;
  /** The program file is gone, so the entry does nothing. */
  missing: boolean;
  advice: { kind: "disable" | "keep"; reason: string } | null;
}

export interface PerfSample {
  cpu: number;
  cores: number[];
  cpuMhz: number;
  memTotal: number;
  memUsed: number;
  memCached: number;
  commitTotal: number;
  commitLimit: number;
  pagedPool: number;
  nonpagedPool: number;
  processes: number;
  threads: number;
  handles: number;
  uptimeSecs: number;
  disks: { index: number; letters: string; active: number; read: number; write: number; responseMs: number }[];
  /** Bytes per second; bandwidth in bits per second. */
  nets: { key: string; name: string; recv: number; sent: number; bandwidth: number }[];
  gpus: { luid: string; util: number; engines: [string, number][]; dedicatedUsed: number; sharedUsed: number }[];
}

export interface HardwareInfo {
  cpu: { name: string; baseMhz: number; cores: number; logical: number; sockets: number; l2Kb: number; l3Kb: number; virtualization: boolean | null };
  mem: { speedMhz: number; slotsUsed: number; slotsTotal: number; form: string };
  disks: { index: number; model: string; media: string; bus: string; size: number }[];
  nets: { key: string; description: string; alias: string; ipv4: string; wireless: boolean; physical: boolean }[];
  gpus: { luid: string; name: string; dedicatedTotal: number; sharedTotal: number }[];
}

export interface ProcGroup {
  name: string;
  count: number;
  /** Percent of the whole machine. */
  cpu: number;
  memory: number;
  path: string | null;
}

export interface FileDetails {
  icon: string | null;
  description: string | null;
  company: string | null;
  target: string | null;
}

export interface WindowPick {
  hwnd: number;
  title: string;
  className: string;
  pid: number;
  /** `chrome.exe` */
  name: string;
  path: string | null;
  commandLine: string | null;
  startedAt: number | null;
  memory: number | null;
  threads: number;
  parentPid: number | null;
  parentName: string | null;
  elevated: boolean | null;
  /** A Store app shown through ApplicationFrameHost; `pid` is the app's own process. */
  hosted: boolean;
  description: string | null;
  company: string | null;
  icon: string | null;
}

export interface VDisk {
  path: string;
  size: number;
  owner: string;
  kind: "wsl" | "docker" | "claude" | "other";
  inUse: boolean;
}

export type CategoryId =
  | "system"
  | "programs"
  | "vm"
  | "dev"
  | "appdata"
  | "temp"
  | "personal"
  | "projects"
  | "recycle"
  | "other"
  | "hidden";

const inTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

async function call<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (!inTauri) return mock.invoke<T>(cmd, args);
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

async function on<T>(event: string, handler: (payload: T) => void): Promise<UnlistenFn> {
  if (!inTauri) return mock.listen(event, handler as (p: unknown) => void);
  const { listen } = await import("@tauri-apps/api/event");
  return listen<T>(event, (e) => handler(e.payload));
}

export const api = {
  listDrives: () => call<DriveInfo[]>("list_drives"),
  /** `fast`: read the NTFS master file table (needs administrator rights; Windows asks). */
  startScan: (root: string, fast = false) => call<void>("start_scan", { root, fast }),
  canFastScan: (root: string) => call<boolean>("can_fast_scan", { root }),
  cancelScan: () => call<void>("cancel_scan"),
  getTree: (path: string, depth: number, minShare: number, limit: number) =>
    call<TreeItem>("get_tree", { path, depth, minShare, limit }),
  /** The last saved scan of `root`, made current; null when there is none. */
  restoreScan: (root: string) => call<ScanSummary | null>("restore_scan", { root }),
  /** The scan of `root` running now, as far as it has got; null when there is none to follow. */
  scanLive: (root: string) => call<TreeItem | null>("scan_live", { root }),
  pathActions: (path: string) => call<PathActions>("path_actions", { path }),
  forgetPaths: (paths: string[]) => call<void>("forget_paths", { paths }),
  searchScan: (root: string, query: SearchQuery) => call<Hit[]>("search_scan", { root, query }),
  staleFolders: (root: string, days: number, minSize: number) => call<Hit[]>("stale_folders", { root, days, minSize }),
  extStats: (root: string) => call<ExtStat[]>("ext_stats", { root }),
  largeFiles: (root: string) => call<LargeFile[]>("large_files", { root }),
  scanSummaries: () => call<ScanSummary[]>("scan_summaries"),
  analyzeCleanup: () => call<CleanItem[]>("analyze_cleanup"),
  /** `picks`: the paths ticked in each pickable item, by id. */
  runCleanup: (ids: string[], picks: Record<string, string[]>) => call<CleanResult[]>("run_cleanup", { ids, picks }),
  deleteFiles: (paths: string[], permanent: boolean) => call<Outcome>("delete_files", { paths, permanent }),
  /** Moves hand-picked files to the same path on `driveRoot` ("D:\\"). */
  moveFiles: (paths: string[], driveRoot: string) => call<MoveOutcome>("move_files", { paths, driveRoot }),
  scanHistory: (root: string) => call<ScanSummary[]>("scan_history", { root }),
  scanDiff: (root: string, baseAt: number, currentAt: number) => call<ScanDiff>("scan_diff", { root, baseAt, currentAt }),
  analyzeDownloads: () => call<DownloadItem[]>("analyze_downloads"),
  findDuplicates: (minSize: number) => call<void>("find_duplicates", { minSize }),
  cancelDuplicates: () => call<void>("cancel_duplicates"),
  deleteDuplicates: (paths: string[], permanent: boolean) => call<Outcome>("delete_duplicates", { paths, permanent }),
  migrationCandidates: () => call<MoveCandidate[]>("migration_candidates"),
  migrationStatus: () => call<MoveCandidate[]>("migration_status"),
  migrateFolder: (id: string, driveRoot: string | null, restore: boolean) => call<void>("migrate_folder", { id, driveRoot, restore }),
  onMigrateProgress: (h: (p: MoveProgress) => void) => on("migrate-progress", h),
  onMigrateDone: (h: (d: MoveDone) => void) => on("migrate-done", h),
  listVdisks: () => call<VDisk[]>("list_vdisks"),
  shutdownWsl: () => call<void>("shutdown_wsl"),
  compactVdisk: (path: string) => call<{ before: number; after: number }>("compact_vdisk", { path }),
  onDupesProgress: (h: (p: DupeProgress) => void) => on("dupes-progress", h),
  onDupesDone: (h: (g: DupeGroup[]) => void) => on("dupes-done", h),
  revealPath: (path: string) => call<void>("reveal_path", { path }),
  /** The crash dump from a crash not yet shown to the user, or null. */
  crashReport: () => call<string | null>("crash_report"),
  /** Asks for a newer release now; null when this is the newest. */
  checkUpdate: () => call<UpdateInfo | null>("check_update"),
  /** What the daily check found before this window was there to show it. */
  pendingUpdate: () => call<UpdateInfo | null>("pending_update"),
  installUpdate: () => call<void>("install_update"),
  skipUpdate: (version: string) => call<void>("skip_update", { version }),
  openReleases: () => call<void>("open_releases"),
  crashReportSeen: () => call<void>("crash_report_seen"),
  openFeedback: () => call<void>("open_feedback"),
  listStartup: () => call<StartupItem[]>("list_startup"),
  setStartupEnabled: (id: string, enabled: boolean) => call<void>("set_startup_enabled", { id, enabled }),
  perfSample: () => call<PerfSample>("perf_sample"),
  perfProcesses: () => call<ProcGroup[]>("perf_processes"),
  perfHardware: () => call<HardwareInfo>("perf_hardware"),
  fileDetails: (paths: string[]) => call<Record<string, FileDetails>>("file_details", { paths }),
  endProcess: (name: string) => call<number>("end_process", { name }),
  perfStop: () => call<void>("perf_stop"),
  pickWindow: () => call<WindowPick | null>("pick_window"),
  lastPick: () => call<WindowPick | null>("last_pick"),
  focusWindow: (hwnd: number) => call<void>("focus_window", { hwnd }),
  endPid: (pid: number) => call<void>("end_pid", { pid }),
  takePendingPage: () => call<string | null>("take_pending_page"),
  setCloseToTray: (on: boolean) => call<void>("set_close_to_tray", { on }),
  closeMainWindow: () => call<void>("close_main_window"),
  onNavigate: (h: (page: string) => void) => on("navigate", h),
  onUpdateAvailable: (h: (u: UpdateInfo) => void) => on("update-available", h),
  onUpdateProgress: (h: (p: UpdateProgress) => void) => on("update-progress", h),
  onCloseAsked: (h: () => void) => on("close-asked", h),
  listApps: () => call<AppInfo[]>("list_apps"),
  uninstallApp: (id: string) => call<void>("uninstall_app", { id }),
  stopUninstallWait: (id: string) => call<void>("stop_uninstall_wait", { id }),
  cleanAppLeftovers: (id: string, paths: string[]) => call<Outcome>("clean_app_leftovers", { id, paths }),
  onAppMeasured: (h: (m: AppMeasured) => void) => on("app-measured", h),
  onAppIcons: (h: (icons: Record<string, string>) => void) => on("app-icons", h),
  onAppsUpdated: (h: (apps: AppInfo[]) => void) => on("apps-updated", h),
  onPerfHardware: (h: (hw: HardwareInfo) => void) => on("perf-hardware", h),
  onAppUninstall: (h: (r: UninstallResult) => void) => on("app-uninstall", h),
  onScanProgress: (h: (p: ScanProgress) => void) => on("scan-progress", h),
  onScanDone: (h: (s: ScanSummary) => void) => on("scan-done", h),
  /** The scan of the given root broke off with an internal error; nothing was saved. */
  onScanFailed: (h: (root: string) => void) => on("scan-failed", h),
  /** A scan that could not run or finish, with why (a fast scan without administrator rights). */
  onScanError: (h: (e: { root: string; message: string }) => void) => on("scan-error", h),
  onAnalyzeProgress: (h: (p: AnalyzeProgress) => void) => on("analyze-progress", h),
  onCleanProgress: (h: (p: CleanProgress) => void) => on("clean-progress", h),
};
