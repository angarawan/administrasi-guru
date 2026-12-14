import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpenCheck,
  ClipboardList,
  Compass,
  FileSpreadsheet,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Save,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PerangkatBuilderView } from './components/PerangkatBuilderView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { ReportPrintPreview } from './components/ReportPrintPreview';
import { Module1Perencanaan } from './components/modules/Module1Perencanaan';
import { Module2Pelaksanaan } from './components/modules/Module2Pelaksanaan';
import { Module3Penilaian } from './components/modules/Module3Penilaian';
import { Module4PengembanganDiri } from './components/modules/Module4PengembanganDiri';
import { Module5Ekstrakurikuler } from './components/modules/Module5Ekstrakurikuler';
import { Module6WaliKelas } from './components/modules/Module6WaliKelas';
import { Module7GuruWali } from './components/modules/Module7GuruWali';
import { auth, signInWithGoogle, signOutUser, testConnection } from './lib/firebase';
import {
  createReportPeriod,
  deletePerangkatAjar,
  fetchTeacherProfile,
  listPerangkatAjar,
  listPeriodReports,
  listReportPeriods,
  savePerangkatAjar,
  saveSikepoReport,
  upsertTeacherProfile,
} from './lib/firestoreService';
import {
  calculateCompletion,
  createDefaultCover,
  createDefaultPayload,
  REPORT_META_LIST,
  type AnyReportPayload,
  type CoverData,
  type EkstrakurikulerPayload,
  type GuruWaliPayload,
  type PelaksanaanPayload,
  type PengembanganDiriPayload,
  type PenilaianPayload,
  type PerangkatItem,
  type PerangkatKind,
  type PerencanaanPayload,
  type ReportKey,
  type ReportPeriod,
  type SikepoReportDoc,
  type TeacherProfile,
  type WaliKelasPayload,
} from './types/sikepo';

type ActiveRoute =
  | { kind: 'dashboard' }
  | { kind: 'profile' }
  | { kind: 'report'; key: ReportKey; preview: boolean }
  | { kind: 'perangkat'; perangkatKind: PerangkatKind };

const LOCAL_STORAGE_KEY = 'sikepo_local_workspace_v1';

interface LocalWorkspaceData {
  profile: TeacherProfile;
  periods: ReportPeriod[];
  reportsByPeriod: Record<string, Partial<Record<ReportKey, SikepoReportDoc>>>;
  perangkat?: PerangkatItem[];
}

function createInitialLocalData(): LocalWorkspaceData {
  const defaultPeriod: ReportPeriod = {
    id: 'local_2026_ganjil_des',
    ownerId: 'local_user',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    bulan: 'Desember 2026',
    label: 'Ganjil 2026/2027 · Desember 2026',
  };
  return {
    profile: {
      uid: 'local_user',
      email: 'guru@sekolah.sch.id',
      namaGuru: 'Guru Pengampu',
      nip: '',
      mataPelajaran: '',
      faseKelas: '',
      dinasProvinsi: 'PEMERINTAH PROVINSI BALI',
      namaSekolah: 'SMA Negeri 1 Tejakula',
      npsn: '50100282',
      nss: '30.1.22.01.00.037',
      alamatSekolah: 'Jalan Singaraja-Amlapura Desa Tejakula Kecamatan Tejakula Kabupaten Buleleng Provinsi Bali',
      websiteSekolah: 'www.smanegerisatutejakula.sch.id',
      emailSekolah: 'smanegeri1tejakula@gmail.com',
      teleponSekolah: '(0362)3304516',
      kodePos: '81173',
      kota: 'Tejakula',
      namaKepalaSekolah: 'Nyoman Sukrada, S.Pd., M.Pd.',
      nipKepalaSekolah: '19680105 199103 1 020',
      logoKiri: null,
      logoKanan: null,
    },
    periods: [defaultPeriod],
    reportsByPeriod: { [defaultPeriod.id]: {} },
    perangkat: [],
  };
}

function loadLocalData(): LocalWorkspaceData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialLocalData();
    const parsed = JSON.parse(raw) as LocalWorkspaceData;
    if (!parsed.periods?.length) return createInitialLocalData();
    return {
      ...parsed,
      perangkat: Array.isArray(parsed.perangkat) ? parsed.perangkat : [],
    };
  } catch {
    return createInitialLocalData();
  }
}

const PERANGKAT_MENU: { kind: PerangkatKind; label: string; icon: React.ReactNode }[] = [
  {
    kind: 'cp',
    label: 'Capaian Pembelajaran (CP)',
    icon: <Compass className="w-4 h-4 shrink-0" />,
  },
  {
    kind: 'tp',
    label: 'Tujuan Pembelajaran (TP)',
    icon: <Target className="w-4 h-4 shrink-0" />,
  },
  {
    kind: 'atp',
    label: 'Alur Tujuan Pembelajaran (ATP)',
    icon: <GitBranch className="w-4 h-4 shrink-0" />,
  },
  {
    kind: 'modul_ajar',
    label: 'Modul Ajar',
    icon: <BookOpenCheck className="w-4 h-4 shrink-0" />,
  },
  {
    kind: 'lkm',
    label: 'Lembar Kerja Murid (LKM)',
    icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
  },
  {
    kind: 'penilaian',
    label: 'Penilaian & Rubrik',
    icon: <ClipboardList className="w-4 h-4 shrink-0" />,
  },
];

function SikepoAppInner() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [localMode, setLocalMode] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [periods, setPeriods] = useState<ReportPeriod[]>([]);
  const [activePeriodId, setActivePeriodId] = useState<string>('');
  const [reports, setReports] = useState<Partial<Record<ReportKey, SikepoReportDoc>>>({});
  const [perangkatItems, setPerangkatItems] = useState<PerangkatItem[]>([]);

  const [route, setRoute] = useState<ActiveRoute>({ kind: 'dashboard' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Draft editing state for the active report
  const [draftCover, setDraftCover] = useState<CoverData | null>(null);
  const [draftPayload, setDraftPayload] = useState<AnyReportPayload | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savingReport, setSavingReport] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setLocalMode(false);
      }
    });
    return unsub;
  }, []);

  // Load workspace data when authenticated or in local mode
  useEffect(() => {
    if (!authReady) return;

    if (localMode && !user) {
      const data = loadLocalData();
      setProfile(data.profile);
      setPeriods(data.periods);
      const firstId = data.periods[0].id;
      setActivePeriodId(firstId);
      setReports(data.reportsByPeriod[firstId] || {});
      setPerangkatItems(data.perangkat || []);
      return;
    }

    if (!user) return;

    let cancelled = false;
    setLoadingData(true);

    (async () => {
      let p = await fetchTeacherProfile(user.uid);
      if (!p) {
        p = {
          uid: user.uid,
          email: user.email || '',
          namaGuru: user.displayName || 'Guru Pengampu',
          nip: '',
          mataPelajaran: '',
          faseKelas: '',
          dinasProvinsi: 'PEMERINTAH PROVINSI BALI',
          namaSekolah: 'SMA Negeri 1 Tejakula',
          npsn: '50100282',
          nss: '30.1.22.01.00.037',
          alamatSekolah: 'Jalan Singaraja-Amlapura Desa Tejakula Kecamatan Tejakula Kabupaten Buleleng Provinsi Bali',
          websiteSekolah: 'www.smanegerisatutejakula.sch.id',
          emailSekolah: 'smanegeri1tejakula@gmail.com',
          teleponSekolah: '(0362)3304516',
          kodePos: '81173',
          kota: 'Tejakula',
          namaKepalaSekolah: 'Nyoman Sukrada, S.Pd., M.Pd.',
          nipKepalaSekolah: '19680105 199103 1 020',
          logoKiri: null,
          logoKanan: null,
        };
        await upsertTeacherProfile(p);
      }

      let periodList = await listReportPeriods(user.uid);
      if (periodList.length === 0) {
        const created = await createReportPeriod(user.uid, {
          tahunAjaran: '2026/2027',
          semester: 'Ganjil',
          bulan: 'Desember 2026',
          label: 'Ganjil 2026/2027 · Desember 2026',
        });
        periodList = [created];
      }

      const selectedId = periodList[0].id;
      const [periodReports, perangkatList] = await Promise.all([
        listPeriodReports(user.uid, selectedId),
        listPerangkatAjar(user.uid),
      ]);

      if (!cancelled) {
        setProfile(p);
        setPeriods(periodList);
        setActivePeriodId(selectedId);
        setReports(periodReports);
        setPerangkatItems(perangkatList);
        setLoadingData(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user, localMode]);

  const activePeriod = periods.find((p) => p.id === activePeriodId) || periods[0];

  const handleSelectPeriod = async (nextId: string) => {
    setActivePeriodId(nextId);
    setRoute({ kind: 'dashboard' });
    setDraftCover(null);
    setDraftPayload(null);
    setIsDirty(false);

    if (localMode && !user) {
      const data = loadLocalData();
      setReports(data.reportsByPeriod[nextId] || {});
      return;
    }

    if (user) {
      setLoadingData(true);
      try {
        const periodReports = await listPeriodReports(user.uid, nextId);
        setReports(periodReports);
      } finally {
        setLoadingData(false);
      }
    }
  };

  const handleCreatePeriod = async (input: Omit<ReportPeriod, 'id' | 'ownerId'>) => {
    if (localMode && !user) {
      const data = loadLocalData();
      const created: ReportPeriod = {
        id: `local_${Date.now()}`,
        ownerId: 'local_user',
        ...input,
      };
      data.periods = [created, ...data.periods];
      data.reportsByPeriod[created.id] = {};
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      setPeriods(data.periods);
      setActivePeriodId(created.id);
      setReports({});
      return;
    }

    if (!user) return;
    const created = await createReportPeriod(user.uid, input);
    setPeriods((prev) => [created, ...prev]);
    setActivePeriodId(created.id);
    setReports({});
  };

  const handleSaveProfile = async (next: TeacherProfile) => {
    if (localMode && !user) {
      const data = loadLocalData();
      data.profile = next;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      setProfile(next);
      return;
    }

    await upsertTeacherProfile(next);
    setProfile(next);
  };

  const openReport = (key: ReportKey, preview = false) => {
    const existing = reports[key];
    const cover = existing?.cover || createDefaultCover(key, profile || undefined);
    const payload = existing?.payload || createDefaultPayload(key);
    setDraftCover(cover);
    setDraftPayload(payload);
    setIsDirty(false);
    setSaveNotice('');
    setRoute({ kind: 'report', key, preview });
    setMobileMenuOpen(false);
  };

  const openPerangkat = (perangkatKind: PerangkatKind) => {
    setRoute({ kind: 'perangkat', perangkatKind });
    setMobileMenuOpen(false);
  };

  const handleSavePerangkat = async (item: PerangkatItem): Promise<PerangkatItem> => {
    const normalized: PerangkatItem = {
      ...item,
      ownerId: user?.uid || 'local_user',
      updatedAt: new Date().toISOString(),
    };

    if (localMode && !user) {
      const data = loadLocalData();
      const list = data.perangkat || [];
      const exists = list.some((i) => i.id === normalized.id);
      const nextList = exists
        ? list.map((i) => (i.id === normalized.id ? normalized : i))
        : [normalized, ...list];
      data.perangkat = nextList;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      setPerangkatItems(nextList);
      return normalized;
    }

    if (!user) return normalized;
    const saved = await savePerangkatAjar(user.uid, normalized);
    setPerangkatItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      return exists ? prev.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...prev];
    });
    return saved;
  };

  const handleDeletePerangkat = async (id: string) => {
    if (localMode && !user) {
      const data = loadLocalData();
      const nextList = (data.perangkat || []).filter((i) => i.id !== id);
      data.perangkat = nextList;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      setPerangkatItems(nextList);
      return;
    }

    if (!user) return;
    await deletePerangkatAjar(user.uid, id);
    setPerangkatItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSaveActiveReport = async () => {
    if (route.kind !== 'report' || !draftCover || !draftPayload || !activePeriod) return;
    const key = route.key;
    setSavingReport(true);
    setSaveNotice('');

    try {
      let pct = calculateCompletion(key, draftPayload);

      if (localMode && !user) {
        const data = loadLocalData();
        const docItem: SikepoReportDoc = {
          ownerId: 'local_user',
          reportKey: key,
          completionPercent: pct,
          cover: draftCover,
          payload: draftPayload,
        };
        if (!data.reportsByPeriod[activePeriod.id]) {
          data.reportsByPeriod[activePeriod.id] = {};
        }
        data.reportsByPeriod[activePeriod.id][key] = docItem;
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
        setReports((prev) => ({ ...prev, [key]: docItem }));
      } else if (user) {
        pct = await saveSikepoReport(user.uid, activePeriod.id, key, draftCover, draftPayload);
        const docItem: SikepoReportDoc = {
          ownerId: user.uid,
          reportKey: key,
          completionPercent: pct,
          cover: draftCover,
          payload: draftPayload,
        };
        setReports((prev) => ({ ...prev, [key]: docItem }));
      }

      setIsDirty(false);
      setSaveNotice(`Tersimpan (${pct}% terisi)`);
    } finally {
      setSavingReport(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Memuat aplikasi SIKEPO...</div>
      </div>
    );
  }

  if (!user && !localMode) {
    return <AuthGate onUseLocalMode={() => setLocalMode(true)} />;
  }

  if (loadingData || !profile || !activePeriod) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="h-4 w-40 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-3 w-3/4 bg-slate-100 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  const activeMeta =
    route.kind === 'report'
      ? REPORT_META_LIST.find((m) => m.key === route.key)
      : null;

  const activePerangkatTitle =
    route.kind === 'perangkat'
      ? PERANGKAT_MENU.find((m) => m.kind === route.perangkatKind)?.label
      : null;

  const renderReportEditor = (key: ReportKey) => {
    if (!draftCover || !draftPayload) return null;
    const onCoverChange = (c: CoverData) => {
      setDraftCover(c);
      setIsDirty(true);
      setSaveNotice('');
    };
    const onPayloadChange = (p: AnyReportPayload) => {
      setDraftPayload(p);
      setIsDirty(true);
      setSaveNotice('');
    };

    switch (key) {
      case 'perencanaan':
        return (
          <Module1Perencanaan
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as PerencanaanPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'pelaksanaan':
        return (
          <Module2Pelaksanaan
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as PelaksanaanPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'penilaian':
        return (
          <Module3Penilaian
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as PenilaianPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'pengembangan_diri':
        return (
          <Module4PengembanganDiri
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as PengembanganDiriPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'ekstrakurikuler':
        return (
          <Module5Ekstrakurikuler
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as EkstrakurikulerPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'wali_kelas':
        return (
          <Module6WaliKelas
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as WaliKelasPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
      case 'guru_wali':
        return (
          <Module7GuruWali
            cover={draftCover}
            onCoverChange={onCoverChange}
            payload={draftPayload as GuruWaliPayload}
            onChange={onPayloadChange}
            profile={profile}
            period={activePeriod}
          />
        );
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-68">
      <div className="px-5 py-5 border-b border-slate-200">
        <div className="text-lg font-bold tracking-tight text-slate-900 font-display">
          SIKEPO
        </div>
        <div className="text-xs text-slate-500 mt-0.5 truncate">
          {profile.namaSekolah || 'Laporan Kinerja Guru'}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <button
          type="button"
          onClick={() => {
            setRoute({ kind: 'dashboard' });
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors text-left ${
            route.kind === 'dashboard'
              ? 'bg-blue-50 text-blue-800'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span className="truncate">Dashboard Utama</span>
        </button>

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold text-slate-400">
          Laporan SIKEPO
        </div>

        {REPORT_META_LIST.map((meta) => {
          const active = route.kind === 'report' && route.key === meta.key;
          const pct =
            active && draftPayload
              ? calculateCompletion(meta.key, draftPayload)
              : reports[meta.key]?.completionPercent || 0;

          return (
            <button
              key={meta.key}
              type="button"
              onClick={() => openReport(meta.key, false)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg transition-colors text-left ${
                active
                  ? 'bg-blue-50 text-blue-800 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 font-medium'
              }`}
            >
              <span className="truncate">{meta.shortTitle}</span>
              <span
                className={`font-mono-tabular text-[11px] shrink-0 ${
                  pct >= 80 ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {pct}%
              </span>
            </button>
          );
        })}

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold text-slate-400">
          Perangkat Ajar &amp; Asesmen
        </div>

        {PERANGKAT_MENU.map((item) => {
          const active =
            route.kind === 'perangkat' && route.perangkatKind === item.kind;
          const count = perangkatItems.filter((p) => p.kind === item.kind).length;
          return (
            <button
              key={item.kind}
              type="button"
              onClick={() => openPerangkat(item.kind)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg transition-colors text-left ${
                active
                  ? 'bg-blue-50 text-blue-800 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 font-medium'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {count > 0 && (
                <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold text-slate-400">
          Pengaturan
        </div>

        <button
          type="button"
          onClick={() => {
            setRoute({ kind: 'profile' });
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors text-left ${
            route.kind === 'profile'
              ? 'bg-blue-50 text-blue-800'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="truncate">Profil Guru &amp; Sekolah</span>
        </button>
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-2.5">
        <div className="text-xs">
          <div className="font-semibold text-slate-900 truncate">{profile.namaGuru}</div>
          <div className="text-[11px] text-slate-500 truncate">
            {user ? user.email : 'Penyimpanan Lokal Perangkat'}
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => signOutUser()}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            Masuk Google (Cloud)
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="relative z-10 m-3 p-2 bg-white rounded-lg self-start text-slate-700"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                <span>SIKEPO</span>
                <span aria-hidden="true">/</span>
                <span className="truncate">{activePeriod.label}</span>
              </div>
              <h1 className="text-sm lg:text-base font-bold text-slate-900 truncate">
                {route.kind === 'dashboard' && 'Dashboard Kelengkapan Laporan'}
                {route.kind === 'profile' && 'Pengaturan Profil Guru & Sekolah'}
                {route.kind === 'report' && activeMeta?.title}
                {route.kind === 'perangkat' && activePerangkatTitle}
              </h1>
            </div>
          </div>

          {route.kind === 'report' && (
            <div className="flex items-center gap-2 shrink-0">
              {saveNotice && (
                <span className="hidden sm:inline text-xs font-medium text-emerald-700 mr-1">
                  {saveNotice}
                </span>
              )}
              {isDirty && !saveNotice && (
                <span className="hidden sm:inline text-xs font-medium text-amber-700 mr-1">
                  Belum disimpan
                </span>
              )}

              <button
                type="button"
                onClick={handleSaveActiveReport}
                disabled={savingReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingReport ? 'Menyimpan...' : 'Simpan'}</span>
              </button>

              {!route.preview && (
                <button
                  type="button"
                  onClick={async () => {
                    if (isDirty) await handleSaveActiveReport();
                    setRoute({ kind: 'report', key: route.key, preview: true });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pratinjau &amp; PDF</span>
                </button>
              )}
            </div>
          )}
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto">
          {route.kind === 'dashboard' && (
            <DashboardView
              profile={profile}
              periods={periods}
              activePeriod={activePeriod}
              onSelectPeriod={handleSelectPeriod}
              onCreatePeriod={handleCreatePeriod}
              reports={reports}
              perangkatItems={perangkatItems}
              onOpenReport={openReport}
              onOpenPerangkat={openPerangkat}
              onOpenProfile={() => setRoute({ kind: 'profile' })}
            />
          )}

          {route.kind === 'profile' && (
            <ProfileSettingsView profile={profile} onSave={handleSaveProfile} />
          )}

          {route.kind === 'perangkat' && (
            <PerangkatBuilderView
              key={route.perangkatKind}
              kind={route.perangkatKind}
              items={perangkatItems}
              profile={profile}
              period={activePeriod}
              onSaveItem={handleSavePerangkat}
              onDeleteItem={handleDeletePerangkat}
            />
          )}

          {route.kind === 'report' &&
            draftCover &&
            draftPayload &&
            (route.preview ? (
              <ReportPrintPreview
                reportKey={route.key}
                cover={draftCover}
                payload={draftPayload}
                profile={profile}
                period={activePeriod}
                onBackToEdit={() =>
                  setRoute({ kind: 'report', key: route.key, preview: false })
                }
              />
            ) : (
              renderReportEditor(route.key)
            ))}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SikepoAppInner />
    </ErrorBoundary>
  );
}
