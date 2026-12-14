export type ReportKey =
  | 'perencanaan'
  | 'pelaksanaan'
  | 'penilaian'
  | 'pengembangan_diri'
  | 'ekstrakurikuler'
  | 'wali_kelas'
  | 'guru_wali';

export type PerangkatKind = 'cp' | 'tp' | 'atp' | 'modul_ajar' | 'lkm' | 'penilaian';

export type InputMode = 'manual' | 'upload';

export interface AttachmentRef {
  attachmentId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  externalUrl: string;
  caption: string;
  uploadedAt: string;
}

export interface HybridValue {
  mode: InputMode;
  textContent: string;
  attachment: AttachmentRef | null;
}

export interface PhotoItem {
  id: string;
  attachment: AttachmentRef | null;
  caption: string;
  tanggal: string;
  kategori?: string;
}

export interface CoverData {
  coverMode?: 'auto' | 'upload';
  coverAttachment?: AttachmentRef | null;
  judulLaporan: string;
  subJudul: string;
  kelasRombel: string;
  tanggalPengesahan: string;
}

export interface TeacherProfile {
  uid: string;
  email: string;
  namaGuru: string;
  nip: string;
  mataPelajaran: string;
  faseKelas: string;
  dinasProvinsi?: string;
  namaSekolah: string;
  npsn: string;
  nss?: string;
  alamatSekolah: string;
  websiteSekolah?: string;
  emailSekolah?: string;
  teleponSekolah?: string;
  kodePos?: string;
  kota: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  logoKiri?: AttachmentRef | null;
  logoKanan?: AttachmentRef | null;
}

export interface ReportPeriod {
  id: string;
  ownerId: string;
  tahunAjaran: string;
  semester: 'Ganjil' | 'Genap';
  bulan: string;
  label: string;
}

// 1. Laporan Perencanaan Pembelajaran
export interface JadwalRow {
  id: string;
  hari: string;
  jamKe: string;
  kelas: string;
  mataPelajaran: string;
  alokasiJp: number;
}

export interface MingguEfektifRow {
  id: string;
  bulan: string;
  jumlahMinggu: number;
  mingguTidakEfektif: number;
  keteranganTidakEfektif: string;
}

export interface ProtaRow {
  id: string;
  semester: 'Ganjil' | 'Genap';
  materiPokok: string;
  alokasiJp: number;
  keterangan: string;
}

export interface PromesRow {
  id: string;
  bulan: string;
  tujuanPembelajaran: string;
  alokasiJp: number;
  mingguKe: string;
}

export interface PerencanaanPayload {
  kalenderPendidikan: HybridValue;
  jadwalMode: InputMode;
  jadwalRows: JadwalRow[];
  jadwalAttachment: AttachmentRef | null;
  mingguEfektifMode: InputMode;
  mingguEfektifRows: MingguEfektifRow[];
  jpPerMinggu: number;
  mingguEfektifAttachment: AttachmentRef | null;
  protaMode: InputMode;
  protaRows: ProtaRow[];
  protaAttachment: AttachmentRef | null;
  promesMode: InputMode;
  promesRows: PromesRow[];
  promesAttachment: AttachmentRef | null;
  cpAtp: HybridValue;
  modulAjar: HybridValue;
  lkm: HybridValue;
  kktp: HybridValue;
}

// 2. Laporan Pelaksanaan Pembelajaran
export interface JurnalMengajarRow {
  id: string;
  tanggal: string;
  kelas: string;
  jamKe: string;
  materi: string;
  aktivitas: string;
  ketercapaian: string;
}

export interface KehadiranSiswaRow {
  id: string;
  namaSiswa: string;
  kelas: string;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
}

export interface TindakLanjutSiswaRow {
  id: string;
  tanggal: string;
  namaSiswa: string;
  kelas: string;
  kategoriMasalah: string;
  tindakLanjut: string;
  hasil: string;
}

export interface PelaksanaanPayload {
  modulDanLkpd: HybridValue;
  jurnalMengajar: JurnalMengajarRow[];
  daftarHadirMode: InputMode;
  daftarHadirRows: KehadiranSiswaRow[];
  daftarHadirAttachment: AttachmentRef | null;
  catatanTindakLanjut: TindakLanjutSiswaRow[];
  umpanBalikGuruLkm: HybridValue;
  refleksiUmpanBalikSiswa: HybridValue;
  refleksiGuruBulanan: string;
  dokumentasiFoto: PhotoItem[];
}

// 3. Laporan Penilaian Pembelajaran
export interface PenilaianIdentitas {
  judulTes: string;
  materiPokok: string;
  capaianPembelajaran: string;
  bentukSoal: string;
  jumlahSoal: number;
  kelasSemester: string;
  tpLabels: [string, string, string, string, string];
}

export interface KisiKisiRow {
  id: string;
  nomorSoal: string;
  capaianPembelajaran?: string;
  tujuanPembelajaran: string;
  materiPokok?: string;
  indikatorSoal: string;
  levelBloom: 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
  levelKognitifLabel?: string;
  tingkatKesukaran: 'Mudah' | 'Sedang' | 'Sulit';
  bentukSoal: string;
}

export interface TelaahSoalRow {
  aspectId: string;
  values: string[];
}

export interface TelaahSoalData {
  mode: InputMode;
  mataPelajaran?: string;
  jumlahSoal: number;
  penyusunSoal: string;
  penelaah: string;
  rows: TelaahSoalRow[];
  attachment: AttachmentRef | null;
}

export interface SoalFormatifItem {
  id: string;
  nomorSoal: string;
  pertanyaan: string;
  pilihanA: string;
  pilihanB: string;
  pilihanC: string;
  pilihanD: string;
  pilihanE: string;
  kunciJawaban: 'A' | 'B' | 'C' | 'D' | 'E';
}

export interface AnalisisButirRow {
  id: string;
  nomorSoal: string;
  tingkatKesukaranIndeks?: string;
  tingkatKesukaranTafsiran?: string;
  dayaBedaIndeks?: string;
  dayaBedaTafsiran?: string;
  statusSoal?: string;
  validitas: string;
  reliabilitas: string;
  dayaPembeda: string;
  indeksKesukaran: string;
  keputusan: 'Dipakai' | 'Revisi' | 'Dibuang';
}

export interface DaftarNilaiRow {
  id: string;
  namaSiswa: string;
  kelas: string;
  prtk1?: number | null;
  for1?: number | null;
  prtk2?: number | null;
  for2?: number | null;
  prtk3?: number | null;
  for3?: number | null;
  prtk4?: number | null;
  for4?: number | null;
  prtk5?: number | null;
  for5?: number | null;
  rataRataNilai?: number | null;
  sts?: number | null;
  sas?: number | null;
  nilai: number;
  kktpTarget: number;
  catatan: string;
}

export interface RencanaTindakLanjut4F {
  judulRtl: string;
  fact: string;
  feeling: string;
  finding: string;
  futureBankSoal: string;
  futureStrategiLapangan: string;
}

export interface PenilaianPayload {
  identitasPenilaian?: PenilaianIdentitas;
  kisiKisiMode: InputMode;
  kisiKisiRows: KisiKisiRow[];
  kisiKisiAttachment: AttachmentRef | null;
  telaahSoal?: TelaahSoalData;
  instrumenSoal: HybridValue;
  soalFormatifItems?: SoalFormatifItem[];
  analisisKuantitatifMode: InputMode;
  analisisKuantitatifRows: AnalisisButirRow[];
  analisisKuantitatifSummary: string;
  analisisKuantitatifAttachment: AttachmentRef | null;
  daftarNilaiMode: InputMode;
  daftarNilaiRows: DaftarNilaiRow[];
  daftarNilaiAttachment: AttachmentRef | null;
  rencanaTindakLanjut: HybridValue;
  rencanaTindakLanjut4F?: RencanaTindakLanjut4F;
  dokumentasiFoto: PhotoItem[];
}

// 4. Laporan Pengembangan Diri
export type JenisPengembanganDiri =
  | 'Pelatihan Mandiri di Platform Ruang GTK'
  | 'Webinar'
  | 'Seminar'
  | 'Workshop'
  | 'Diklat'
  | 'Training';

export interface PengembanganDiriPayload {
  jenisKegiatan: JenisPengembanganDiri;
  namaKegiatan: string;
  penyelenggara: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  durasiJp: string;
  rangkumanMateri: string;
  manfaatKompetensi: string;
  tindakLanjut: string;
  buktiDukungMode: InputMode;
  buktiDukungCatatan: string;
  buktiDukungFiles: PhotoItem[];
}

// 5. Laporan Ekstrakurikuler
export interface EkskulJadwalRow {
  id: string;
  pertemuan: string;
  tanggal: string;
  materi: string;
  tempat: string;
  penanggungJawab: string;
}

export interface EkskulPesertaRow {
  id: string;
  namaSiswa: string;
  kelas: string;
  peran: string;
  statusAktif: 'Aktif' | 'Cukup Aktif' | 'Kurang Aktif';
}

export interface EkskulSarprasRow {
  id: string;
  namaAlat: string;
  jumlah: number;
  kondisi: 'Baik' | 'Perlu Perbaikan' | 'Rusak';
  pemanfaatan: string;
}

export interface EkskulHadirRow {
  id: string;
  nama: string;
  peran: 'Peserta' | 'Pendamping';
  kelasJabatan: string;
  hadirCount: number;
  totalPertemuan: number;
}

export interface EkstrakurikulerPayload {
  namaEkstrakurikuler: string;
  harapan: string;
  fakta: string;
  target: string;
  jadwalKegiatan: EkskulJadwalRow[];
  daftarPeserta: EkskulPesertaRow[];
  sarprasAlat: EkskulSarprasRow[];
  materiPelaksanaan: string;
  tujuanKegiatan: string;
  targetCapaianKegiatan: string;
  harapanJangkaPendek: string;
  harapanJangkaPanjang: string;
  uraianPelaksanaanNyata: string;
  kondisiSarprasPemanfaatan: string;
  daftarHadirMode: InputMode;
  daftarHadirRows: EkskulHadirRow[];
  daftarHadirAttachment: AttachmentRef | null;
  dokumentasiFoto: PhotoItem[];
}

// 6. Laporan Wali Kelas
export interface WaliKelasKehadiranRow {
  id: string;
  namaSiswa: string;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  catatanTindakan: string;
  pemantauanLanjutan: string;
}

export interface WaliKelasKasusRow {
  id: string;
  namaSiswa: string;
  kategori: 'Alpha > 1x' | 'Terlambat Berulang' | 'Bolos' | 'Masalah Perilaku/Akademik';
  uraianMasalah: string;
  tindakLanjut: string;
  hasilPendampingan: string;
}

export interface InventarisKelasRow {
  id: string;
  namaBarang: string;
  jumlah: number;
  kondisi: 'Baik' | 'Masalah Kecil' | 'Rusak';
  tindakLanjutPerbaikan: string;
}

export interface WaliKelasPayload {
  namaKelasPerwalian: string;
  kehadiranMode: InputMode;
  kehadiranRows: WaliKelasKehadiranRow[];
  kehadiranAttachment: AttachmentRef | null;
  kasusTindakLanjut: WaliKelasKasusRow[];
  fotoPendampinganKasus: PhotoItem[];
  inventarisKelas: InventarisKelasRow[];
  catatanKondisiKelas: string;
  fotoKondisiKelas: PhotoItem[];
  strukturOrganisasiKelas: string;
  evaluasiProgram7K: string;
  catatanKebersihanSpesifik: string;
  fotoKebersihanKolaborasi: PhotoItem[];
  catatanJumatSehat: string;
  fotoJumatSehat: PhotoItem[];
}

// 7. Laporan Guru Wali
export interface SiswaBinaanRow {
  id: string;
  namaSiswa: string;
  kelas: string;
  profilAkademik: string;
  minatBakat: string;
  kebutuhanPendampingan: string;
}

export interface JurnalGuruWaliRow {
  id: string;
  tanggal: string;
  namaSiswa: string;
  aspekBimbingan: 'Akademik' | 'Karakter' | 'Sosial-Emosional' | 'Kedisiplinan';
  uraianPendampingan: string;
  responDanTindakLanjut: string;
}

export interface KolaborasiGuruWaliRow {
  id: string;
  tanggal: string;
  pihakTerkait: 'Orang Tua/Wali' | 'Wali Kelas' | 'Guru Mapel' | 'Guru BK';
  namaSiswa: string;
  hasilKoordinasi: string;
}

export interface GuruWaliPayload {
  jumlahSiswaBinaan: number;
  siswaBinaan: SiswaBinaanRow[];
  jurnalPendampingan: JurnalGuruWaliRow[];
  rekapPemantauanPerkembangan: string;
  catatanKolaborasi: KolaborasiGuruWaliRow[];
  evaluasiDanRencanaTindakLanjut: string;
  dokumentasiFoto: PhotoItem[];
}

export type AnyReportPayload =
  | PerencanaanPayload
  | PelaksanaanPayload
  | PenilaianPayload
  | PengembanganDiriPayload
  | EkstrakurikulerPayload
  | WaliKelasPayload
  | GuruWaliPayload;

export interface SikepoReportDoc {
  ownerId: string;
  reportKey: ReportKey;
  completionPercent: number;
  cover: CoverData;
  payload: AnyReportPayload;
}

// ==========================================
// PERANGKAT AJAR BARU: MODUL AJAR, LKM, PENILAIAN
// ==========================================

export interface ModulAjarData {
  judulTopik: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  faseKelas: string;
  semester: string;
  alokasiWaktu: string;
  namaPenyusun: string;
  dasarCp: string;
  capaianPembelajaran: string;
  lingkupMateri: string;
  tujuanPembelajaran: string;
  durasiPendahuluan: string;
  kegiatanPendahuluan: string;
  durasiInti: string;
  kegiatanInti: string;
  durasiPenutup: string;
  kegiatanPenutup: string;
  asesmenAwal: string;
  asesmenSikap: string;
  asesmenPengetahuan: string;
  asesmenKeterampilan: string;
  lampiran: string;
  daftarPustaka: string;
  tempatTanggal: string;
}

export interface LkmSoalRow {
  id: string;
  pertanyaan: string;
  petunjukJawaban: string;
}

export interface LkmData {
  judulLkm: string;
  topikMateri: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  faseKelas: string;
  semester: string;
  alokasiWaktu: string;
  jenisPengerjaan: 'Individu' | 'Kelompok';
  tujuanAktivitas: string;
  alatBahan: string;
  petunjukKerja: string;
  langkahAktivitas: string;
  tabelPengamatanHeader: string;
  pertanyaanDiskusi: LkmSoalRow[];
  refleksiMurid: string;
  tempatTanggal: string;
}

export interface RubrikKriteriaRow {
  id: string;
  aspek: string;
  skor4: string;
  skor3: string;
  skor2: string;
  skor1: string;
}

export interface SoalPengetahuanRow {
  id: string;
  pertanyaan: string;
  pilihanA: string;
  pilihanB: string;
  pilihanC: string;
  pilihanD: string;
  kunciJawaban: string;
  levelBloom: string;
  bobot: number;
}

export interface PenilaianPerangkatData {
  judulAsesmen: string;
  jenisAsesmen: 'Asesmen Awal & Formatif' | 'Asesmen Formatif' | 'Asesmen Sumatif';
  topikMateri: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  faseKelas: string;
  semester: string;
  namaPenyusun: string;
  pertanyaanAsesmenAwal: string;
  indikatorSikap: string;
  rubrikSikap: RubrikKriteriaRow[];
  soalPengetahuan: SoalPengetahuanRow[];
  rubrikKeterampilan: RubrikKriteriaRow[];
  pedomanPenskoran: string;
  tempatTanggal: string;
}

export interface CpElemenRow {
  id: string;
  elemen: string;
  deskripsiCp: string;
}

export interface CpPerangkatData {
  judulDokumen: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  fase: string;
  tahunAjaran: string;
  namaPenyusun: string;
  dasarHukum: string;
  rasionalMapel: string;
  tujuanMapel: string;
  karakteristikMapel: string;
  elemenRows: CpElemenRow[];
  catatanImplementasi: string;
  tempatTanggal: string;
}

export interface TpRowItem {
  id: string;
  kodeTp: string;
  elemen: string;
  kompetensi: string;
  lingkupMateri: string;
  rumusanTp: string;
  alokasiJp: string;
}

export interface TpPerangkatData {
  judulDokumen: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  faseKelas: string;
  semester: string;
  namaPenyusun: string;
  cpRujukan: string;
  tpRows: TpRowItem[];
  catatanStrategi: string;
  tempatTanggal: string;
}

export interface AtpRowItem {
  id: string;
  urutan: string;
  kodeTp: string;
  semester: string;
  lingkupMateri: string;
  tujuanPembelajaran: string;
  alokasiJp: string;
  asesmenKunci: string;
}

export interface AtpPerangkatData {
  judulDokumen: string;
  satuanPendidikan: string;
  mataPelajaran: string;
  faseKelas: string;
  tahunAjaran: string;
  totalAlokasiJp: string;
  namaPenyusun: string;
  cpFase: string;
  atpRows: AtpRowItem[];
  keteranganAlur: string;
  tempatTanggal: string;
}

export type AnyPerangkatData =
  | CpPerangkatData
  | TpPerangkatData
  | AtpPerangkatData
  | ModulAjarData
  | LkmData
  | PenilaianPerangkatData;

export interface PerangkatItem {
  id: string;
  ownerId: string;
  kind: PerangkatKind;
  title: string;
  data: AnyPerangkatData;
  updatedAt?: string;
}

export interface ReportMeta {
  key: ReportKey;
  title: string;
  shortTitle: string;
  description: string;
}

export const REPORT_META_LIST: ReportMeta[] = [
  {
    key: 'perencanaan',
    title: 'Laporan Perencanaan Pembelajaran',
    shortTitle: 'Perencanaan Pembelajaran',
    description: 'Kalender pendidikan, jadwal, minggu efektif, Prota, Promes, CP-ATP, Modul Ajar, LKM, dan KKTP.',
  },
  {
    key: 'pelaksanaan',
    title: 'Laporan Pelaksanaan Pembelajaran',
    shortTitle: 'Pelaksanaan Pembelajaran',
    description: 'Modul & LKPD, jurnal mengajar, daftar hadir, tindak lanjut siswa, umpan balik LKM, dan refleksi.',
  },
  {
    key: 'penilaian',
    title: 'Laporan Penilaian Pembelajaran',
    shortTitle: 'Penilaian Pembelajaran',
    description: 'Kisi-kisi Taksonomi Bloom, instrumen soal, analisis kuantitatif butir, daftar nilai, dan remedial.',
  },
  {
    key: 'pengembangan_diri',
    title: 'Laporan Pengembangan Diri',
    shortTitle: 'Pengembangan Diri',
    description: 'Pelatihan Ruang GTK, webinar, seminar, workshop, diklat, rangkuman materi, manfaat, dan bukti dukung.',
  },
  {
    key: 'ekstrakurikuler',
    title: 'Laporan Ekstrakurikuler',
    shortTitle: 'Ekstrakurikuler',
    description: 'Perencanaan (harapan, fakta, target, jadwal, peserta, sarpras) dan pelaksanaan kegiatan.',
  },
  {
    key: 'wali_kelas',
    title: 'Laporan Wali Kelas',
    shortTitle: 'Wali Kelas',
    description: 'Pemantauan kehadiran, tindak lanjut Alpha > 1x, inventaris & 7K, kebersihan kolaboratif, Jumat Sehat.',
  },
  {
    key: 'guru_wali',
    title: 'Laporan Guru Wali',
    shortTitle: 'Guru Wali',
    description: 'Profil siswa binaan, jurnal pendampingan akademik/karakter, kolaborasi orang tua/BK, dan evaluasi.',
  },
];

export const emptyHybridValue = (): HybridValue => ({
  mode: 'manual',
  textContent: '',
  attachment: null,
});

export function createDefaultCover(reportKey: ReportKey, profile?: Partial<TeacherProfile>): CoverData {
  const meta = REPORT_META_LIST.find((m) => m.key === reportKey);
  return {
    coverMode: 'auto',
    coverAttachment: null,
    judulLaporan: meta ? meta.title.toUpperCase() : 'LAPORAN SIKEPO',
    subJudul: profile?.mataPelajaran ? `Mata Pelajaran ${profile.mataPelajaran}` : 'Dokumentasi Administrasi & Kinerja Guru',
    kelasRombel: profile?.faseKelas || '',
    tanggalPengesahan: new Date().toISOString().slice(0, 10),
  };
}

export function createDefaultPayload(reportKey: ReportKey): AnyReportPayload {
  switch (reportKey) {
    case 'perencanaan':
      return {
        kalenderPendidikan: { mode: 'upload', textContent: '', attachment: null },
        jadwalMode: 'manual',
        jadwalRows: [],
        jadwalAttachment: null,
        mingguEfektifMode: 'manual',
        mingguEfektifRows: [],
        jpPerMinggu: 4,
        mingguEfektifAttachment: null,
        protaMode: 'manual',
        protaRows: [],
        protaAttachment: null,
        promesMode: 'manual',
        promesRows: [],
        promesAttachment: null,
        cpAtp: emptyHybridValue(),
        modulAjar: emptyHybridValue(),
        lkm: emptyHybridValue(),
        kktp: emptyHybridValue(),
      };
    case 'pelaksanaan':
      return {
        modulDanLkpd: emptyHybridValue(),
        jurnalMengajar: [],
        daftarHadirMode: 'manual',
        daftarHadirRows: [],
        daftarHadirAttachment: null,
        catatanTindakLanjut: [],
        umpanBalikGuruLkm: emptyHybridValue(),
        refleksiUmpanBalikSiswa: emptyHybridValue(),
        refleksiGuruBulanan: '',
        dokumentasiFoto: [],
      };
    case 'penilaian':
      return {
        identitasPenilaian: {
          judulTes: 'Penilaian Formatif',
          materiPokok: '',
          capaianPembelajaran: '',
          bentukSoal: 'Pilihan Ganda',
          jumlahSoal: 25,
          kelasSemester: 'XI / Ganjil',
          tpLabels: ['TP. 1', 'TP. 2', 'TP. 3', 'TP. 4', 'TP. 5'],
        },
        kisiKisiMode: 'manual',
        kisiKisiRows: [],
        kisiKisiAttachment: null,
        telaahSoal: {
          mode: 'manual',
          mataPelajaran: '',
          jumlahSoal: 25,
          penyusunSoal: '',
          penelaah: '',
          rows: [],
          attachment: null,
        },
        instrumenSoal: emptyHybridValue(),
        soalFormatifItems: [],
        analisisKuantitatifMode: 'manual',
        analisisKuantitatifRows: [],
        analisisKuantitatifSummary: '',
        analisisKuantitatifAttachment: null,
        daftarNilaiMode: 'manual',
        daftarNilaiRows: [],
        daftarNilaiAttachment: null,
        rencanaTindakLanjut: emptyHybridValue(),
        rencanaTindakLanjut4F: {
          judulRtl: 'HASIL ANALISIS FORMATIF',
          fact: '',
          feeling: '',
          finding: '',
          futureBankSoal: '',
          futureStrategiLapangan: '',
        },
        dokumentasiFoto: [],
      };
    case 'pengembangan_diri':
      return {
        jenisKegiatan: 'Pelatihan Mandiri di Platform Ruang GTK',
        namaKegiatan: '',
        penyelenggara: '',
        tanggalMulai: '',
        tanggalSelesai: '',
        durasiJp: '',
        rangkumanMateri: '',
        manfaatKompetensi: '',
        tindakLanjut: '',
        buktiDukungMode: 'upload',
        buktiDukungCatatan: '',
        buktiDukungFiles: [],
      };
    case 'ekstrakurikuler':
      return {
        namaEkstrakurikuler: '',
        harapan: '',
        fakta: '',
        target: '',
        jadwalKegiatan: [],
        daftarPeserta: [],
        sarprasAlat: [],
        materiPelaksanaan: '',
        tujuanKegiatan: '',
        targetCapaianKegiatan: '',
        harapanJangkaPendek: '',
        harapanJangkaPanjang: '',
        uraianPelaksanaanNyata: '',
        kondisiSarprasPemanfaatan: '',
        daftarHadirMode: 'manual',
        daftarHadirRows: [],
        daftarHadirAttachment: null,
        dokumentasiFoto: [],
      };
    case 'wali_kelas':
      return {
        namaKelasPerwalian: '',
        kehadiranMode: 'manual',
        kehadiranRows: [],
        kehadiranAttachment: null,
        kasusTindakLanjut: [],
        fotoPendampinganKasus: [],
        inventarisKelas: [],
        catatanKondisiKelas: '',
        fotoKondisiKelas: [],
        strukturOrganisasiKelas: '',
        evaluasiProgram7K: '',
        catatanKebersihanSpesifik: '',
        fotoKebersihanKolaborasi: [],
        catatanJumatSehat: '',
        fotoJumatSehat: [],
      };
    case 'guru_wali':
      return {
        jumlahSiswaBinaan: 0,
        siswaBinaan: [],
        jurnalPendampingan: [],
        rekapPemantauanPerkembangan: '',
        catatanKolaborasi: [],
        evaluasiDanRencanaTindakLanjut: '',
        dokumentasiFoto: [],
      };
  }
}

export function createModulAjarTemplate(profile: TeacherProfile, semester: string, withExample = false): ModulAjarData {
  if (withExample) {
    return {
      judulTopik: 'AKTIVITAS KEBUGARAN JASMANI',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      faseKelas: 'F / XI',
      semester: semester || 'Ganjil',
      alokasiWaktu: '2 JP (1 Pertemuan)',
      namaPenyusun: profile.namaGuru || 'Guru Pengampu',
      dasarCp: 'Berdasarkan Keputusan Ka BSKAP Kemendikdasmen Nomor 046/H/KR/2025',
      capaianPembelajaran:
        'Pada akhir Fase F, murid mampu menunjukkan, menerapkan, menghaluskan, dan mengevaluasi keterampilan gerak spesifik serta prinsip-prinsip latihan kebugaran jasmani yang terkait dengan kesehatan dan keterampilan dalam berbagai situasi latihan yang menantang untuk meningkatkan kinerja gerak dan derajat kebugaran tubuh. Keterampilan dan bentuk latihan tersebut meliputi kelincahan, kekuatan, kecepatan, dan daya tahan, yang dipadukan dengan penerapan strategi latihan sirkuit (circuit training), komunikasi, kerja sama tim, serta pengambilan keputusan yang tepat sesuai kondisi fisik diri. Murid juga menunjukkan sportivitas, tanggung jawab, disiplin, kegigihan, dan kepedulian terhadap keselamatan diri maupun orang lain selama mengikuti aktivitas pembelajaran.',
      lingkupMateri:
        'Aktivitas Kebugaran Jasmani, meliputi:\n● Kelincahan (Agility)\n● Kekuatan (Strength)\n● Kecepatan (Speed)\n● Daya Tahan (Endurance)',
      tujuanPembelajaran:
        '1. Murid mampu menjelaskan pengertian kebugaran jasmani serta empat komponen utamanya (kelincahan, kekuatan, kecepatan, dan daya tahan).\n2. Murid mampu menjelaskan posisi tubuh dan teknik yang benar saat melakukan latihan kelincahan dan kecepatan.\n3. Murid mampu menjelaskan posisi tubuh dan teknik yang benar saat melakukan latihan kekuatan dan daya tahan.\n4. Murid mampu mempraktikkan bentuk latihan kelincahan (shuttle run / zig-zag run) dan kecepatan (sprint) dengan postur tubuh dan gerak yang benar.\n5. Murid mampu mempraktikkan bentuk latihan kekuatan (push-up / sit-up / squat) dan daya tahan (jumping jacks / naik turun tangga) dengan aman dan efektif.\n6. Murid mampu mengombinasikan bentuk latihan kelincahan, kekuatan, kecepatan, dan daya tahan dalam aktivitas latihan sirkuit (circuit training) yang dimodifikasi.\n7. Murid mampu mengidentifikasi kekurangan dalam mempraktikkan bentuk-bentuk latihan kebugaran jasmani.\n8. Murid mampu menganalisis kesalahan umum dan keberhasilan dari gerakan kebugaran jasmani yang telah dipraktikkan.\n9. Murid mampu menyusun rencana perbaikan teknik dan program latihan sederhana untuk pembelajaran berikutnya.',
      durasiPendahuluan: '15 menit',
      kegiatanPendahuluan:
        '● Guru membuka pembelajaran dengan mengucapkan salam, mengajak murid berdoa, memeriksa kehadiran, memotivasi murid, dan memastikan kesiapan belajar.\n● Guru memandu murid melakukan latihan pernapasan selama 1-2 menit untuk meningkatkan fokus dan kesiapan fisik maupun mental.\n● Guru menyampaikan pentingnya nilai sportivitas, disiplin, tanggung jawab, dan kerja sama dalam pembelajaran kebugaran jasmani.\n● Guru mengajukan pertanyaan pemantik untuk menggali pengetahuan awal murid:\n  1. Apa yang kalian ketahui tentang kebugaran jasmani dan manfaatnya bagi tubuh?\n  2. Apa yang kamu ketahui tentang unsur-unsur kebugaran jasmani?\n  3. Apa perbedaan antara latihan kecepatan dengan kelincahan, serta kekuatan dengan daya tahan?\n  4. Bagaimana cara kita melatih kelincahan, kekuatan, kecepatan, dan daya tahan secara efektif dalam satu sesi latihan?\n● Guru mengamati kemampuan awal murid melalui praktik tes awal sederhana (seperti push-up atau zig-zag run singkat) selama 2-3 menit sebagai asesmen diagnostik keterampilan.\n● Guru menyampaikan tujuan pembelajaran, aktivitas, bentuk asesmen, serta kriteria keberhasilan yang akan dicapai hari ini.\n● Guru atau murid memimpin pemanasan peregangan statis dan dinamis, serta lari ringan dilanjutkan permainan sederhana.',
      durasiInti: '60 menit',
      kegiatanInti:
        '● Guru menjelaskan materi tentang konsep kebugaran jasmani, komponen kelincahan, kekuatan, kecepatan, dan daya tahan, serta prinsip-prinsip latihan melalui media pembelajaran digital PJOK.\n● Guru memberikan contoh teknik dan bentuk-bentuk latihan kebugaran jasmani, lalu murid mengamati gerakan yang menunjukkan beberapa kesalahan teknik pada setiap latihan.\n● Guru memperagakan teknik gerakan dan murid mengamati posisi:\n  ○ Postur tubuh dan tumpuan kaki pada latihan kelincahan (zig-zag / shuttle run)\n  ○ Posisi tangan, siku, dan kelurusan tubuh pada latihan kekuatan (push-up, sit-up)\n  ○ Pendaratan, ayunan lengan, dan start pada latihan kecepatan (sprint)\n  ○ Ritme pernapasan dan kontinuitas gerakan pada latihan daya tahan (jumping jack)\n● Guru membagi murid ke dalam kelompok heterogen yang terdiri atas 4-6 orang.\n● Murid berlatih di pos-pos latihan sirkuit (Circuit Training):\n  ○ Pos 1 (Kelincahan): Zig-zag run / shuttle run\n  ○ Pos 2 (Kekuatan): Push-up / sit-up / squat / back-up\n  ○ Pos 3 (Kecepatan): Lari sprint jarak pendek (20-30 meter)\n  ○ Pos 4 (Daya Tahan): Jumping jack / naik turun tangga\n● Murid berlatih secara bergantian antar-pos berpasangan/kelompok dengan bimbingan guru serta umpan balik langsung.\n● Setiap kelompok mendiskusikan penyebab kesalahan teknik, menentukan solusi, dan mengisi Lembar Kerja Murid (LKM) digital/cetak.',
      durasiPenutup: '15 menit',
      kegiatanPenutup:
        '● Guru memimpin murid melakukan pendinginan melalui peregangan statis pada otot lengan, bahu, punggung, pinggang, dan tungkai disertai latihan pernapasan.\n● Guru meminta beberapa murid menyampaikan hasil refleksinya, lalu memberikan penguatan dan motivasi untuk latihan berkelanjutan.\n● Guru menginformasikan materi pertemuan berikutnya mengenai penyusunan program latihan kebugaran pribadi mandiri, kemudian menutup dengan doa bersama dan salam.',
      asesmenAwal:
        'Guru memberikan beberapa pertanyaan lisan atau kuis singkat sebelum pembelajaran:\n1. Jelaskan pengertian kebugaran jasmani?\n2. Apa manfaat utama dari latihan kebugaran jasmani?\n3. Jelaskan perbedaan antara kelincahan (agility) dan kecepatan (speed)?\n4. Sebutkan bentuk latihan yang efektif untuk meningkatkan kekuatan otot lengan dan dada?\n5. Mengapa daya tahan penting dalam aktivitas fisik berdurasi panjang?\n6. Sebutkan komponen kebugaran jasmani yang dominan saat kita berlari melekuk-lekuk menghindari rintangan?\nHasil jawaban digunakan untuk mengetahui pengetahuan awal murid.',
      asesmenSikap:
        'Guru melakukan observasi selama kegiatan pembelajaran meliputi: disiplin, sportivitas, kerja sama, tanggung jawab, dan percaya diri.\nInstrumen: Lembar Observasi Sikap',
      asesmenPengetahuan:
        'Murid dinilai berdasarkan kemampuan:\n● Menjelaskan pengertian kebugaran jasmani dan empat komponen utamanya\n● Menjelaskan teknik dan bentuk latihan kelincahan, kekuatan, kecepatan, dan daya tahan\n● Menganalisis kesalahan gerakan serta strategi perbaikan latihan\nInstrumen: Pilihan ganda',
      asesmenKeterampilan:
        'Guru mengamati kemampuan murid dalam:\n● Melakukan bentuk-bentuk gerakan kelincahan dan kecepatan dengan benar dan aman\n● Melakukan bentuk-bentuk gerakan kekuatan dan daya tahan dengan postur yang tepat\nInstrumen: Rubrik Penilaian Unjuk Kerja',
      lampiran:
        '1. Lembar Kerja Murid (LKM) Aktivitas Kebugaran Jasmani\n2. Rubrik Observasi Sikap\n3. Rubrik Penilaian Keterampilan Unjuk Kerja\n4. Rubrik Penilaian Pengetahuan',
      daftarPustaka:
        '1. Kementerian Pendidikan Dasar dan Menengah Republik Indonesia. (2025). Keputusan Kepala Badan Standar, Kurikulum, dan Asesmen Pendidikan Nomor 046/H/KR/2025 tentang Capaian Pembelajaran pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah. Jakarta: Kemendikdasmen.\n2. Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia. (2022). Buku Panduan Guru Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SMA/SMK Kelas XI. Jakarta: Pusat Perbukuan.\n3. Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia. (2022). Buku Siswa Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SMA/SMK Kelas XI. Jakarta: Pusat Perbukuan.',
      tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
    };
  }

  return {
    judulTopik: '',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    faseKelas: profile.faseKelas || '',
    semester: semester || 'Ganjil',
    alokasiWaktu: '2 JP (1 Pertemuan)',
    namaPenyusun: profile.namaGuru || '',
    dasarCp: 'Berdasarkan Keputusan Ka BSKAP Kemendikdasmen Nomor 046/H/KR/2025',
    capaianPembelajaran: '',
    lingkupMateri: '',
    tujuanPembelajaran: '',
    durasiPendahuluan: '15 menit',
    kegiatanPendahuluan: '',
    durasiInti: '60 menit',
    kegiatanInti: '',
    durasiPenutup: '15 menit',
    kegiatanPenutup: '',
    asesmenAwal: '',
    asesmenSikap: '',
    asesmenPengetahuan: '',
    asesmenKeterampilan: '',
    lampiran: '',
    daftarPustaka: '',
    tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
  };
}

export function createLkmTemplate(profile: TeacherProfile, semester: string, withExample = false): LkmData {
  if (withExample) {
    return {
      judulLkm: 'LEMBAR KERJA MURID (LKM) — CIRCUIT TRAINING KEBUGARAN JASMANI',
      topikMateri: 'Aktivitas Kebugaran Jasmani (Kelincahan, Kekuatan, Kecepatan, Daya Tahan)',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      faseKelas: 'F / XI',
      semester: semester || 'Ganjil',
      alokasiWaktu: '45 Menit',
      jenisPengerjaan: 'Kelompok',
      tujuanAktivitas:
        'Murid mampu mempraktikkan, mengamati kesalahan gerak, dan menyusun strategi perbaikan teknik latihan kelincahan, kekuatan, kecepatan, dan daya tahan dalam format circuit training.',
      alatBahan:
        '● Cone / pembatas lapangan\n● Stopwatch / timer dan peluit\n● Matras olahraga dan lintasan lari 20-30 meter\n● Alat tulis atau gawai pengisi LKM',
      petunjukKerja:
        '1. Bentuklah kelompok heterogen beranggotakan 4-6 orang.\n2. Lakukan pemanasan terlebih dahulu sebelum memulai aktivitas pada tiap pos.\n3. Bergantian melakukan latihan pada Pos 1 hingga Pos 4, sementara anggota lain mengamati teknik gerakan.\n4. Catat hasil pengamatan dan diskusikan perbaikan tekniknya pada kolom di bawah.',
      langkahAktivitas:
        '● Pos 1 (Kelincahan): Lari zig-zag / shuttle run melewati 5 cone dengan cepat tanpa menyentuh cone.\n● Pos 2 (Kekuatan): Push-up / sit-up / squat sebanyak kemampuan maksimal dalam 30 detik dengan postur lurus.\n● Pos 3 (Kecepatan): Sprint jarak 25 meter dari posisi start berdiri dengan ayunan lengan aktif.\n● Pos 4 (Daya Tahan): Jumping jack ritmis selama 45 detik sambil menjaga ritme pernapasan.',
      tabelPengamatanHeader: 'Pos Latihan / Komponen | Hasil Praktik (Waktu/Repetisi) | Kesalahan Teknik yang Ditemukan | Solusi Perbaikan',
      pertanyaanDiskusi: [
        {
          id: 'lkm_q1',
          pertanyaan: 'Jelaskan perbedaan gerak dan tujuan latihan antara Pos 1 (Kelincahan) dan Pos 3 (Kecepatan)!',
          petunjukJawaban: 'Kelincahan menekankan perubahan arah cepat dengan keseimbangan, sedangkan kecepatan menekankan gerak lurus dalam waktu sesingkat mungkin.',
        },
        {
          id: 'lkm_q2',
          pertanyaan: 'Kesalahan postur apa yang paling sering muncul saat melakukan latihan kekuatan (push-up/squat), dan bagaimana cara memperbaikinya?',
          petunjukJawaban: 'Pinggul terlalu turun/naik atau lutut melewati ujung jari kaki saat squat; perbaikan melalui kontrol inti tubuh dan pengamatan rekan.',
        },
        {
          id: 'lkm_q3',
          pertanyaan: 'Susunlah rancangan program latihan kebugaran mandiri sederhana untuk 1 minggu ke depan!',
          petunjukJawaban: 'Mencantumkan jenis latihan, frekuensi (mis. 3x seminggu), intensitas, dan durasi.',
        },
      ],
      refleksiMurid:
        'Tuliskan hal baru yang sudah kamu kuasai hari ini serta bagian gerakan yang masih perlu dilatih lebih lanjut.',
      tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
    };
  }

  return {
    judulLkm: 'LEMBAR KERJA MURID (LKM)',
    topikMateri: '',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    faseKelas: profile.faseKelas || '',
    semester: semester || 'Ganjil',
    alokasiWaktu: '45 Menit',
    jenisPengerjaan: 'Kelompok',
    tujuanAktivitas: '',
    alatBahan: '',
    petunjukKerja: '',
    langkahAktivitas: '',
    tabelPengamatanHeader: 'Aspek Pengamatan | Hasil | Catatan',
    pertanyaanDiskusi: [],
    refleksiMurid: '',
    tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
  };
}

export function createPenilaianTemplate(profile: TeacherProfile, semester: string, withExample = false): PenilaianPerangkatData {
  if (withExample) {
    return {
      judulAsesmen: 'INSTRUMEN & RUBRIK PENILAIAN AKTIVITAS KEBUGARAN JASMANI',
      jenisAsesmen: 'Asesmen Awal & Formatif',
      topikMateri: 'Aktivitas Kebugaran Jasmani (Kelincahan, Kekuatan, Kecepatan, Daya Tahan)',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      faseKelas: 'F / XI',
      semester: semester || 'Ganjil',
      namaPenyusun: profile.namaGuru || 'Guru Pengampu',
      pertanyaanAsesmenAwal:
        '1. Jelaskan pengertian kebugaran jasmani?\n2. Apa manfaat utama dari latihan kebugaran jasmani?\n3. Jelaskan perbedaan antara kelincahan (agility) dan kecepatan (speed)?\n4. Sebutkan bentuk latihan yang efektif untuk meningkatkan kekuatan otot lengan dan dada?\n5. Mengapa daya tahan penting dalam aktivitas fisik berdurasi panjang?\n6. Sebutkan komponen kebugaran jasmani yang dominan saat kita berlari melekuk-lekuk menghindari rintangan?',
      indikatorSikap:
        'Observasi selama kegiatan pembelajaran meliputi aspek: Disiplin, Sportivitas, Kerja Sama, Tanggung Jawab, dan Percaya Diri.',
      rubrikSikap: [
        {
          id: 'rs1',
          aspek: 'Disiplin & Tanggung Jawab',
          skor4: 'Selalu hadir tepat waktu, memakai pakaian olahraga lengkap, dan menuntaskan latihan setiap pos tanpa diingatkan.',
          skor3: 'Hadir tepat waktu dan menuntaskan latihan dengan sedikit arahan guru.',
          skor2: 'Terkadang menunda latihan atau kurang tertib dalam pergantian pos.',
          skor1: 'Sering terlambat/tidak mengikuti instruksi dan tidak menyelesaikan tugas pos.',
        },
        {
          id: 'rs2',
          aspek: 'Sportivitas & Kerja Sama Tim',
          skor4: 'Aktif mendukung rekan kelompok, jujur mencatat hasil latihan, dan menjaga keselamatan diri serta teman.',
          skor3: 'Bekerja sama dengan baik dan bersikap jujur saat pencatatan hasil.',
          skor2: 'Kurang aktif berdiskusi atau sesekali kurang menjaga kekompakan tim.',
          skor1: 'Tidak mau bekerja sama atau bersikap tidak sportif selama latihan.',
        },
      ],
      soalPengetahuan: [
        {
          id: 'sp1',
          pertanyaan: 'Kemampuan tubuh untuk mengubah arah posisi secara cepat dan tepat tanpa kehilangan keseimbangan disebut...',
          pilihanA: 'Kecepatan (Speed)',
          pilihanB: 'Kelincahan (Agility)',
          pilihanC: 'Kekuatan (Strength)',
          pilihanD: 'Daya Tahan (Endurance)',
          kunciJawaban: 'B',
          levelBloom: 'C1',
          bobot: 25,
        },
        {
          id: 'sp2',
          pertanyaan: 'Saat melakukan latihan push-up, seorang murid terlihat membiarkan pinggulnya turun menyentuh lantai. Dampak dari kesalahan teknik tersebut adalah...',
          pilihanA: 'Otot inti tidak bekerja optimal dan risiko nyeri punggung bawah meningkat',
          pilihanB: 'Kecepatan lari sprint meningkat drastis',
          pilihanC: 'Kapasitas paru-paru langsung bertambah',
          pilihanD: 'Latihan menjadi lebih efektif untuk otot kaki',
          kunciJawaban: 'A',
          levelBloom: 'C4',
          bobot: 25,
        },
      ],
      rubrikKeterampilan: [
        {
          id: 'rk1',
          aspek: 'Teknik Kelincahan (Zig-zag / Shuttle Run)',
          skor4: 'Postur condong seimbang, tumpuan kaki lincah, perubahan arah sangat cepat dan aman tanpa menyentuh cone.',
          skor3: 'Postur cukup baik, perubahan arah cepat dengan sedikit kehilangan keseimbangan.',
          skor2: 'Gerakan masih kaku dan sesekali menyentuh/menjatuhkan cone.',
          skor1: 'Tidak menguasai teknik tumpuan dan sering kehilangan keseimbangan.',
        },
        {
          id: 'rk2',
          aspek: 'Teknik Kekuatan & Daya Tahan (Push-up / Squat / Jumping Jack)',
          skor4: 'Kelurusan tubuh terjaga penuh, ritme pernapasan teratur, dan gerakan konsisten sesuai prosedur aman.',
          skor3: 'Postur tubuh baik dan ritme gerakan cukup konsisten.',
          skor2: 'Postur tubuh mulai goyah di pertengahan set dan napas kurang teratur.',
          skor1: 'Postur tidak sesuai teknik dasar sehingga berisiko cedera.',
        },
      ],
      pedomanPenskoran:
        'Nilai Akhir = (Jumlah Skor Diperoleh / Skor Maksimal) × 100. Kriteria Ketuntasan Tujuan Pembelajaran (KKTP): ≥ 75 (Tuntas), < 75 (Remedial teknik/pemahaman).',
      tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
    };
  }

  return {
    judulAsesmen: 'INSTRUMEN & RUBRIK PENILAIAN',
    jenisAsesmen: 'Asesmen Formatif',
    topikMateri: '',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    faseKelas: profile.faseKelas || '',
    semester: semester || 'Ganjil',
    namaPenyusun: profile.namaGuru || '',
    pertanyaanAsesmenAwal: '',
    indikatorSikap: '',
    rubrikSikap: [],
    soalPengetahuan: [],
    rubrikKeterampilan: [],
    pedomanPenskoran: '',
    tempatTanggal: `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
  };
}

export function createCpTemplate(profile: TeacherProfile, withExample = false): CpPerangkatData {
  const defaultDate = `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`;
  if (withExample) {
    return {
      judulDokumen: 'CAPAIAN PEMBELAJARAN (CP)',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      fase: 'Fase F (Kelas XI & XII)',
      tahunAjaran: '2026/2027',
      namaPenyusun: profile.namaGuru || 'Guru Pengampu',
      dasarHukum: 'Berdasarkan Keputusan Ka BSKAP Kemendikdasmen Nomor 046/H/KR/2025',
      rasionalMapel:
        'Mata pelajaran Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK) membekali murid dengan literasi jasmani yang menyeluruh guna membangun pola hidup aktif sepanjang hayat, kebugaran jasmani, karakter sportivitas, kerja sama tim, dan tanggung jawab terhadap kesehatan diri maupun lingkungan sosial.',
      tujuanMapel:
        '1. Mengembangkan kesadaran arti penting aktivitas jasmani untuk mencapai pertumbuhan, perkembangan, dan kebugaran tubuh secara berkelanjutan.\n2. Menerapkan dan mengevaluasi keterampilan gerak spesifik serta strategi aktivitas jasmani dalam berbagai situasi menantang.\n3. Menginternalisasi nilai sportivitas, disiplin, kejujuran, kerja sama tim, dan kepedulian terhadap keselamatan.',
      karakteristikMapel:
        '● Pembelajaran berbasis praktik gerak aktif yang memadukan penguasaan keterampilan, pemahaman konsep kebugaran, dan refleksi.\n● Penerapan asesmen autentik yang mencakup aspek sikap, pengetahuan, dan unjuk kerja keterampilan.\n● Pengembangan kompetensi dilakukan secara progresif melalui empat elemen utama PJOK.',
      elemenRows: [
        {
          id: 'cp_el1',
          elemen: 'Terampil Bergerak',
          deskripsiCp:
            'Pada akhir Fase F, murid mampu menunjukkan, menerapkan, menghaluskan, dan mengevaluasi keterampilan gerak spesifik dalam berbagai situasi latihan yang menantang untuk meningkatkan kinerja gerak dan efektivitas aktivitas fisik.',
        },
        {
          id: 'cp_el2',
          elemen: 'Belajar Melalui Gerak',
          deskripsiCp:
            'Murid mampu merancang dan menerapkan strategi latihan (termasuk circuit training), berkomunikasi efektif, bekerja sama dalam tim, mengambil keputusan tepat sesuai kondisi fisik diri, serta menunjukkan sportivitas dan kepedulian keselamatan.',
        },
        {
          id: 'cp_el3',
          elemen: 'Bergaya Hidup Aktif',
          deskripsiCp:
            'Murid mampu berpartisipasi aktif dalam latihan kebugaran jasmani (kelincahan, kekuatan, kecepatan, dan daya tahan) serta menyusun program latihan mandiri guna meningkatkan derajat kebugaran tubuh.',
        },
        {
          id: 'cp_el4',
          elemen: 'Memilih Hidup yang Menyehatkan',
          deskripsiCp:
            'Murid mampu menganalisis prinsip-prinsip latihan kebugaran jasmani yang terkait dengan kesehatan, pencegahan cedera, pemulihan tubuh, serta kebiasaan hidup sehat sehari-hari.',
        },
      ],
      catatanImplementasi:
        'Capaian Pembelajaran per elemen ini diturunkan menjadi Tujuan Pembelajaran (TP) dan disusun secara berurutan pada Alur Tujuan Pembelajaran (ATP) selama Fase F.',
      tempatTanggal: defaultDate,
    };
  }

  return {
    judulDokumen: 'CAPAIAN PEMBELAJARAN (CP)',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    fase: profile.faseKelas || 'Fase F',
    tahunAjaran: '2026/2027',
    namaPenyusun: profile.namaGuru || '',
    dasarHukum: 'Berdasarkan Keputusan Ka BSKAP Kemendikdasmen Nomor 046/H/KR/2025',
    rasionalMapel: '',
    tujuanMapel: '',
    karakteristikMapel: '',
    elemenRows: [],
    catatanImplementasi: '',
    tempatTanggal: defaultDate,
  };
}

export function createTpTemplate(profile: TeacherProfile, semester: string, withExample = false): TpPerangkatData {
  const defaultDate = `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`;
  if (withExample) {
    return {
      judulDokumen: 'TUJUAN PEMBELAJARAN (TP)',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      faseKelas: 'F / XI',
      semester: semester || 'Ganjil',
      namaPenyusun: profile.namaGuru || 'Guru Pengampu',
      cpRujukan:
        'Pada akhir Fase F, murid mampu menunjukkan, menerapkan, menghaluskan, dan mengevaluasi keterampilan gerak spesifik serta prinsip-prinsip latihan kebugaran jasmani (kelincahan, kekuatan, kecepatan, dan daya tahan) yang dipadukan dengan strategi latihan sirkuit (circuit training), kerja sama tim, dan kepedulian keselamatan.',
      tpRows: [
        {
          id: 'tp_1',
          kodeTp: 'TP.11.1',
          elemen: 'Memilih Hidup yang Menyehatkan',
          kompetensi: 'Menjelaskan',
          lingkupMateri: 'Konsep Kebugaran Jasmani',
          rumusanTp:
            '1. Menjelaskan pengertian kebugaran jasmani serta empat komponen utamanya (kelincahan, kekuatan, kecepatan, dan daya tahan).\n2. Menjelaskan posisi tubuh dan teknik yang benar pada latihan kebugaran.',
          alokasiJp: '2 JP',
        },
        {
          id: 'tp_2',
          kodeTp: 'TP.11.2',
          elemen: 'Terampil Bergerak',
          kompetensi: 'Mempraktikkan',
          lingkupMateri: 'Latihan Kelincahan & Kecepatan',
          rumusanTp:
            'Mempraktikkan bentuk latihan kelincahan (shuttle run / zig-zag run) dan kecepatan (sprint jarak pendek) dengan postur tubuh, tumpuan kaki, serta ayunan lengan yang benar dan aman.',
          alokasiJp: '2 JP',
        },
        {
          id: 'tp_3',
          kodeTp: 'TP.11.3',
          elemen: 'Terampil Bergerak',
          kompetensi: 'Mempraktikkan',
          lingkupMateri: 'Latihan Kekuatan & Daya Tahan',
          rumusanTp:
            'Mempraktikkan bentuk latihan kekuatan (push-up / sit-up / squat) dan daya tahan (jumping jacks / naik turun tangga) secara aman, terkontrol, dan efektif.',
          alokasiJp: '2 JP',
        },
        {
          id: 'tp_4',
          kodeTp: 'TP.11.4',
          elemen: 'Belajar Melalui Gerak & Bergaya Hidup Aktif',
          kompetensi: 'Mengombinasikan & Mengevaluasi',
          lingkupMateri: 'Circuit Training & Program Mandiri',
          rumusanTp:
            '1. Mengombinasikan latihan kelincahan, kekuatan, kecepatan, dan daya tahan dalam simulasi latihan sirkuit (circuit training).\n2. Mengidentifikasi kesalahan umum gerak serta menyusun rencana perbaikan teknik dan program latihan pribadi sederhana.',
          alokasiJp: '2 JP',
        },
      ],
      catatanStrategi:
        '● Perumusan Tujuan Pembelajaran mempertimbangkan kompetensi pengetahuan, keterampilan gerak, serta penguatan karakter profil lulusan.\n● Setiap butir TP dapat diturunkan langsung ke dalam langkah pembelajaran pada Modul Ajar dan instrumen asesmen.',
      tempatTanggal: defaultDate,
    };
  }

  return {
    judulDokumen: 'TUJUAN PEMBELAJARAN (TP)',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    faseKelas: profile.faseKelas || '',
    semester: semester || 'Ganjil',
    namaPenyusun: profile.namaGuru || '',
    cpRujukan: '',
    tpRows: [],
    catatanStrategi: '',
    tempatTanggal: defaultDate,
  };
}

export function createAtpTemplate(profile: TeacherProfile, withExample = false): AtpPerangkatData {
  const defaultDate = `${profile.kota || 'Tejakula'}, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`;
  if (withExample) {
    return {
      judulDokumen: 'ALUR TUJUAN PEMBELAJARAN (ATP)',
      satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
      mataPelajaran: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
      faseKelas: 'F / XI',
      tahunAjaran: '2026/2027',
      totalAlokasiJp: '16 JP (Semester Ganjil)',
      namaPenyusun: profile.namaGuru || 'Guru Pengampu',
      cpFase:
        'Berdasarkan Keputusan Ka BSKAP Nomor 046/H/KR/2025, pada akhir Fase F murid mampu menerapkan, menghaluskan, dan mengevaluasi keterampilan gerak spesifik serta prinsip latihan kebugaran jasmani, permainan bola besar, dan atletik dengan sportivitas, kerja sama, dan keselamatan.',
      atpRows: [
        {
          id: 'atp_1',
          urutan: '1',
          kodeTp: 'TP.11.1',
          semester: 'Ganjil',
          lingkupMateri: 'Konsep & Asesmen Awal Kebugaran Jasmani',
          tujuanPembelajaran:
            'Menjelaskan pengertian, manfaat, serta empat komponen utama kebugaran jasmani (kelincahan, kekuatan, kecepatan, dan daya tahan) serta mengidentifikasi kemampuan awal diri.',
          alokasiJp: '2 JP',
          asesmenKunci: 'Kuis diagnostik awal & tanya jawab lisan',
        },
        {
          id: 'atp_2',
          urutan: '2',
          kodeTp: 'TP.11.2',
          semester: 'Ganjil',
          lingkupMateri: 'Latihan Kelincahan & Kecepatan',
          tujuanPembelajaran:
            'Mempraktikkan teknik latihan kelincahan (shuttle run / zig-zag run) dan kecepatan (sprint 20-30 meter) dengan postur tubuh yang tepat dan aman.',
          alokasiJp: '4 JP',
          asesmenKunci: 'Lembar observasi sikap & unjuk kerja teknik',
        },
        {
          id: 'atp_3',
          urutan: '3',
          kodeTp: 'TP.11.3',
          semester: 'Ganjil',
          lingkupMateri: 'Latihan Kekuatan & Daya Tahan',
          tujuanPembelajaran:
            'Mempraktikkan latihan kekuatan otot (push-up, sit-up, squat) dan daya tahan kardiorespirasi (jumping jacks) dengan ritme pernapasan dan kelurusan tubuh yang benar.',
          alokasiJp: '4 JP',
          asesmenKunci: 'Rubrik penilaian unjuk kerja & LKM pengamatan rekan',
        },
        {
          id: 'atp_4',
          urutan: '4',
          kodeTp: 'TP.11.4',
          semester: 'Ganjil',
          lingkupMateri: 'Simulasi Circuit Training & Rencana Latihan Mandiri',
          tujuanPembelajaran:
            'Mengombinasikan keempat komponen latihan ke dalam circuit training kelompok, menganalisis kesalahan gerak, serta menyusun program latihan kebugaran pribadi mandiri.',
          alokasiJp: '6 JP',
          asesmenKunci: 'Tes formatif pilihan ganda, portofolio program mandiri & LKM',
        },
      ],
      keteranganAlur:
        '● Alur disusun dari pemahaman konsep dasar (TP.11.1), penguasaan teknik parsial (TP.11.2 – TP.11.3), hingga integrasi sirkuit dan evaluasi mandiri (TP.11.4).\n● Alokasi waktu dapat disesuaikan dengan kalender akademik dan kesiapan fisik murid.',
      tempatTanggal: defaultDate,
    };
  }

  return {
    judulDokumen: 'ALUR TUJUAN PEMBELAJARAN (ATP)',
    satuanPendidikan: profile.namaSekolah || 'SMA Negeri 1 Tejakula',
    mataPelajaran: profile.mataPelajaran || '',
    faseKelas: profile.faseKelas || '',
    tahunAjaran: '2026/2027',
    totalAlokasiJp: '',
    namaPenyusun: profile.namaGuru || '',
    cpFase: '',
    atpRows: [],
    keteranganAlur: '',
    tempatTanggal: defaultDate,
  };
}

const isHybridFilled = (val?: HybridValue | null) => {
  if (!val) return false;
  return Boolean(val.textContent.trim() || val.attachment);
};

export function calculateCompletion(reportKey: ReportKey, payload: AnyReportPayload): number {
  let checks: boolean[] = [];
  switch (reportKey) {
    case 'perencanaan': {
      const p = payload as PerencanaanPayload;
      checks = [
        isHybridFilled(p.kalenderPendidikan),
        p.jadwalRows.length > 0 || Boolean(p.jadwalAttachment),
        p.mingguEfektifRows.length > 0 || Boolean(p.mingguEfektifAttachment),
        p.protaRows.length > 0 || Boolean(p.protaAttachment),
        p.promesRows.length > 0 || Boolean(p.promesAttachment),
        isHybridFilled(p.cpAtp),
        isHybridFilled(p.modulAjar),
        isHybridFilled(p.lkm),
        isHybridFilled(p.kktp),
      ];
      break;
    }
    case 'pelaksanaan': {
      const p = payload as PelaksanaanPayload;
      checks = [
        isHybridFilled(p.modulDanLkpd),
        p.jurnalMengajar.length > 0,
        p.daftarHadirRows.length > 0 || Boolean(p.daftarHadirAttachment),
        p.catatanTindakLanjut.length > 0,
        isHybridFilled(p.umpanBalikGuruLkm),
        isHybridFilled(p.refleksiUmpanBalikSiswa),
        Boolean(p.refleksiGuruBulanan.trim()),
        p.dokumentasiFoto.length > 0,
      ];
      break;
    }
    case 'penilaian': {
      const p = payload as PenilaianPayload;
      const telaahFilled =
        p.telaahSoal?.mode === 'upload'
          ? Boolean(p.telaahSoal.attachment)
          : Boolean(
              p.telaahSoal?.penelaah?.trim() ||
                p.telaahSoal?.rows?.some((r) => r.values.some((v) => Boolean(v?.trim())))
            );
      const soalFilled =
        (Array.isArray(p.soalFormatifItems) && p.soalFormatifItems.length > 0) ||
        isHybridFilled(p.instrumenSoal);
      const rtl4fFilled = Boolean(
        p.rencanaTindakLanjut4F &&
          (p.rencanaTindakLanjut4F.fact.trim() ||
            p.rencanaTindakLanjut4F.feeling.trim() ||
            p.rencanaTindakLanjut4F.finding.trim() ||
            p.rencanaTindakLanjut4F.futureBankSoal.trim() ||
            p.rencanaTindakLanjut4F.futureStrategiLapangan.trim())
      );
      checks = [
        p.kisiKisiRows.length > 0 || Boolean(p.kisiKisiAttachment),
        telaahFilled,
        soalFilled,
        p.analisisKuantitatifRows.length > 0 ||
          Boolean(p.analisisKuantitatifSummary.trim()) ||
          Boolean(p.analisisKuantitatifAttachment),
        p.daftarNilaiRows.length > 0 || Boolean(p.daftarNilaiAttachment),
        rtl4fFilled || isHybridFilled(p.rencanaTindakLanjut),
        p.dokumentasiFoto.length > 0,
      ];
      break;
    }
    case 'pengembangan_diri': {
      const p = payload as PengembanganDiriPayload;
      checks = [
        Boolean(p.namaKegiatan.trim()),
        Boolean(p.penyelenggara.trim()),
        Boolean(p.tanggalMulai.trim()),
        Boolean(p.rangkumanMateri.trim()),
        Boolean(p.manfaatKompetensi.trim()),
        Boolean(p.tindakLanjut.trim()),
        p.buktiDukungFiles.length > 0 || Boolean(p.buktiDukungCatatan.trim()),
      ];
      break;
    }
    case 'ekstrakurikuler': {
      const p = payload as EkstrakurikulerPayload;
      checks = [
        Boolean(p.namaEkstrakurikuler.trim()),
        Boolean(p.harapan.trim() && p.fakta.trim() && p.target.trim()),
        p.jadwalKegiatan.length > 0,
        p.daftarPeserta.length > 0,
        p.sarprasAlat.length > 0,
        Boolean(p.materiPelaksanaan.trim() && p.tujuanKegiatan.trim()),
        Boolean(p.uraianPelaksanaanNyata.trim()),
        p.daftarHadirRows.length > 0 || Boolean(p.daftarHadirAttachment),
        p.dokumentasiFoto.length > 0,
      ];
      break;
    }
    case 'wali_kelas': {
      const p = payload as WaliKelasPayload;
      checks = [
        p.kehadiranRows.length > 0 || Boolean(p.kehadiranAttachment),
        p.kasusTindakLanjut.length > 0 || p.fotoPendampinganKasus.length > 0,
        p.inventarisKelas.length > 0 || p.fotoKondisiKelas.length > 0,
        Boolean(p.strukturOrganisasiKelas.trim() && p.evaluasiProgram7K.trim()),
        Boolean(p.catatanKebersihanSpesifik.trim()) || p.fotoKebersihanKolaborasi.length > 0,
        Boolean(p.catatanJumatSehat.trim()) || p.fotoJumatSehat.length > 0,
      ];
      break;
    }
    case 'guru_wali': {
      const p = payload as GuruWaliPayload;
      checks = [
        p.siswaBinaan.length > 0,
        p.jurnalPendampingan.length > 0,
        Boolean(p.rekapPemantauanPerkembangan.trim()),
        p.catatanKolaborasi.length > 0,
        Boolean(p.evaluasiDanRencanaTindakLanjut.trim()),
        p.dokumentasiFoto.length > 0,
      ];
      break;
    }
  }
  if (checks.length === 0) return 0;
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}
