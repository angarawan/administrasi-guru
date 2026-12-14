import type {
  PerangkatItem,
  ReportKey,
  ReportPeriod,
  SikepoReportDoc,
  TeacherProfile,
} from '../types/sikepo';

export const LOCAL_STORAGE_KEY = 'sikepo_local_workspace_v1';

export interface LocalWorkspaceData {
  profile: TeacherProfile;
  periods: ReportPeriod[];
  reportsByPeriod: Record<string, Partial<Record<ReportKey, SikepoReportDoc>>>;
  perangkat: PerangkatItem[];
}

export function createDefaultProfile(): TeacherProfile {
  return {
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
    alamatSekolah:
      'Jalan Singaraja-Amlapura Desa Tejakula Kecamatan Tejakula Kabupaten Buleleng Provinsi Bali',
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
}

export function createInitialLocalData(): LocalWorkspaceData {
  const defaultPeriod: ReportPeriod = {
    id: 'local_2026_ganjil_des',
    ownerId: 'local_user',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    bulan: 'Desember 2026',
    label: 'Ganjil 2026/2027 · Desember 2026',
  };

  return {
    profile: createDefaultProfile(),
    periods: [defaultPeriod],
    reportsByPeriod: { [defaultPeriod.id]: {} },
    perangkat: [],
  };
}

export function normalizeLocalData(raw: unknown): LocalWorkspaceData {
  const fallback = createInitialLocalData();
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<LocalWorkspaceData>;

  const periods =
    Array.isArray(candidate.periods) && candidate.periods.length > 0
      ? candidate.periods
      : fallback.periods;

  const profile: TeacherProfile = {
    ...createDefaultProfile(),
    ...(candidate.profile && typeof candidate.profile === 'object' ? candidate.profile : {}),
    uid: 'local_user',
  };

  const reportsByPeriod =
    candidate.reportsByPeriod && typeof candidate.reportsByPeriod === 'object'
      ? candidate.reportsByPeriod
      : { [periods[0].id]: {} };

  const perangkat = Array.isArray(candidate.perangkat) ? candidate.perangkat : [];

  return {
    profile,
    periods,
    reportsByPeriod,
    perangkat,
  };
}

export function loadLocalData(): LocalWorkspaceData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialLocalData();
    return normalizeLocalData(JSON.parse(raw));
  } catch {
    return createInitialLocalData();
  }
}

export function saveLocalData(data: LocalWorkspaceData): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error(
      'Penyimpanan lokal browser penuh. Hapus sebagian lampiran besar atau unduh cadangan data terlebih dahulu.'
    );
  }
}

export function parseWorkspaceBackup(jsonText: string): LocalWorkspaceData {
  const parsed = JSON.parse(jsonText) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Format file cadangan tidak valid.');
  }
  const obj = parsed as Record<string, unknown>;
  if (!obj.profile || !Array.isArray(obj.periods) || obj.periods.length === 0) {
    throw new Error('File cadangan tidak berisi data profil atau periode laporan SIKEPO.');
  }
  return normalizeLocalData(parsed);
}
