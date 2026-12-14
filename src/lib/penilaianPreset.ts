import {
  emptyHybridValue,
  type AnalisisButirRow,
  type DaftarNilaiRow,
  type KisiKisiRow,
  type PenilaianIdentitas,
  type PenilaianPayload,
  type ReportPeriod,
  type RencanaTindakLanjut4F,
  type SoalFormatifItem,
  type TeacherProfile,
  type TelaahSoalData,
  type TelaahSoalRow,
} from '../types/sikepo';

export interface TelaahAspectDef {
  id: string;
  section: 'A. MATERI' | 'B. KONSTRUKSI' | 'C. BAHASA';
  label: string;
  isClassification?: boolean;
}

export const TELAAH_ASPECTS: TelaahAspectDef[] = [
  // A. MATERI
  { id: 'A1', section: 'A. MATERI', label: '1. Soal sesuai dengan indikator (menuntut tes bentuk PG)' },
  { id: 'A2', section: 'A. MATERI', label: '2. Materi yang diukur sesuai dengan kompetensi (UKRK)' },
  { id: 'A3', section: 'A. MATERI', label: '3. Pilihan jawaban homogen dan logis' },
  { id: 'A4', section: 'A. MATERI', label: '4. Hanya ada satu kunci jawaban yang tepat' },
  { id: 'A5', section: 'A. MATERI', label: '5. Klasifikasi soal **)', isClassification: true },
  // B. KONSTRUKSI
  {
    id: 'B1',
    section: 'B. KONSTRUKSI',
    label: '1. Pokok soal dirumuskan dengan menggunakan stimulus yang menarik (baru, mendorong peserta didik untuk membaca).',
  },
  {
    id: 'B2',
    section: 'B. KONSTRUKSI',
    label: '2. Rumusan pokok soal dan pilihan jawaban merupakan pernyataan yang diperlukan saja',
  },
  {
    id: 'B3',
    section: 'B. KONSTRUKSI',
    label: '3. Rumusan pokok soal menggunakan stimulus yang kontekstual (gambar/grafik, teks, visualisasi, dll, sesuai dengan dunia nyata)',
  },
  { id: 'B4', section: 'B. KONSTRUKSI', label: '4. Pokok soal tidak memberi petunjuk kunci jawaban' },
  { id: 'B5', section: 'B. KONSTRUKSI', label: '5. Pokok soal tidak menggunakan pernyataan negatif ganda' },
  { id: 'B6', section: 'B. KONSTRUKSI', label: '6. Gambar/grafik/tabel/diagram dsb. jelas dan berfungsi' },
  { id: 'B7', section: 'B. KONSTRUKSI', label: '7. Panjang rumusan soal relatif sama' },
  {
    id: 'B8',
    section: 'B. KONSTRUKSI',
    label: '8. Pilihan jawaban tidak menggunakan pernyataan "semua jawaban benar" atau "semua jawaban salah"',
  },
  {
    id: 'B9',
    section: 'B. KONSTRUKSI',
    label: '9. Pilihan jawaban yang berbentuk angka atau waktu disusun berdasarkan besar kecilnya angka atau kronologis kejadian',
  },
  { id: 'B10', section: 'B. KONSTRUKSI', label: '10. Butir soal tidak bergantung pada jawaban soal sebelumnya' },
  // C. BAHASA
  { id: 'C1', section: 'C. BAHASA', label: '1. Menggunakan bahasa yang sesuai dng kaidah Bhs. Indonesia' },
  { id: 'C2', section: 'C. BAHASA', label: '2. Menggunakan bahasa yang komunikatif' },
  {
    id: 'C3',
    section: 'C. BAHASA',
    label: '3. Pilihan jawaban tidak mengulang kata/kelompok kata yang sama, kecuali merupakan satu kesatuan pengertian',
  },
  { id: 'C4', section: 'C. BAHASA', label: '4. Tidak menggunakan bahasa yang berlaku setempat/tabu' },
];

export function bloomToLevelLabel(bloom: string): string {
  if (bloom === 'C1') return 'L1 (C1)';
  if (bloom === 'C2') return 'L1 (C2)';
  if (bloom === 'C3') return 'L2 (C3)';
  if (bloom === 'C4') return 'L3 (C4)';
  if (bloom === 'C5') return 'L3 (C5)';
  if (bloom === 'C6') return 'L3 (C6)';
  return `L1 (${bloom || 'C2'})`;
}

export function createDefaultTelaahRows(jumlahSoal: number, fillCheck = false, blooms?: string[]): TelaahSoalRow[] {
  const count = Math.max(1, Math.min(50, jumlahSoal || 25));
  return TELAAH_ASPECTS.map((asp) => ({
    aspectId: asp.id,
    values: Array.from({ length: count }, (_, idx) => {
      if (asp.isClassification) {
        return blooms?.[idx] || 'C2';
      }
      return fillCheck ? '√' : '';
    }),
  }));
}

export function resizeTelaahRows(rows: TelaahSoalRow[], targetCount: number): TelaahSoalRow[] {
  const count = Math.max(1, Math.min(50, targetCount || 25));
  const rowMap = new Map(rows.map((r) => [r.aspectId, r.values]));
  return TELAAH_ASPECTS.map((asp) => {
    const existing = rowMap.get(asp.id) || [];
    return {
      aspectId: asp.id,
      values: Array.from({ length: count }, (_, idx) =>
        existing[idx] !== undefined ? existing[idx] : asp.isClassification ? 'C2' : ''
      ),
    };
  });
}

export function normalizePenilaianPayload(
  raw: PenilaianPayload,
  profile?: TeacherProfile,
  period?: ReportPeriod
): PenilaianPayload {
  const defaultIdentitas: PenilaianIdentitas = {
    judulTes: 'Penilaian Formatif',
    materiPokok: '',
    capaianPembelajaran: '',
    bentukSoal: 'Pilihan Ganda',
    jumlahSoal: raw.kisiKisiRows?.length || 25,
    kelasSemester: `${profile?.faseKelas || 'XI'} / ${period?.semester || 'Ganjil'}`,
    tpLabels: ['TP. 1', 'TP. 2', 'TP. 3', 'TP. 4', 'TP. 5'],
  };

  const ident: PenilaianIdentitas = {
    ...defaultIdentitas,
    ...(raw.identitasPenilaian || {}),
    tpLabels:
      raw.identitasPenilaian?.tpLabels?.length === 5
        ? raw.identitasPenilaian.tpLabels
        : defaultIdentitas.tpLabels,
  };

  const jumlah = raw.telaahSoal?.jumlahSoal || ident.jumlahSoal || 25;
  const telaah: TelaahSoalData = {
    mode: raw.telaahSoal?.mode || 'manual',
    mataPelajaran: raw.telaahSoal?.mataPelajaran ?? profile?.mataPelajaran ?? '',
    jumlahSoal: jumlah,
    penyusunSoal: raw.telaahSoal?.penyusunSoal ?? profile?.namaGuru ?? '',
    penelaah: raw.telaahSoal?.penelaah ?? '',
    rows: raw.telaahSoal?.rows?.length
      ? resizeTelaahRows(raw.telaahSoal.rows, jumlah)
      : createDefaultTelaahRows(jumlah, false),
    attachment: raw.telaahSoal?.attachment ?? null,
  };

  const rtl4f: RencanaTindakLanjut4F = {
    judulRtl:
      raw.rencanaTindakLanjut4F?.judulRtl ||
      (ident.materiPokok
        ? `HASIL ANALISIS FORMATIF MATERI ${ident.materiPokok.toUpperCase()}`
        : 'HASIL ANALISIS FORMATIF'),
    fact: raw.rencanaTindakLanjut4F?.fact ?? '',
    feeling: raw.rencanaTindakLanjut4F?.feeling ?? '',
    finding: raw.rencanaTindakLanjut4F?.finding ?? '',
    futureBankSoal: raw.rencanaTindakLanjut4F?.futureBankSoal ?? '',
    futureStrategiLapangan: raw.rencanaTindakLanjut4F?.futureStrategiLapangan ?? '',
  };

  return {
    ...raw,
    identitasPenilaian: ident,
    telaahSoal: telaah,
    soalFormatifItems: Array.isArray(raw.soalFormatifItems) ? raw.soalFormatifItems : [],
    rencanaTindakLanjut4F: rtl4f,
  };
}

export function computeTafsiranKesukaran(indeksStr: string): string {
  const val = parseFloat(indeksStr.replace(',', '.'));
  if (Number.isNaN(val)) return 'Soal Sedang';
  if (val > 0.7) return 'Soal Mudah';
  if (val >= 0.3) return 'Soal Sedang';
  return 'Soal Sukar';
}

export function computeTafsiranDayaBeda(indeksStr: string): string {
  const val = parseFloat(indeksStr.replace(',', '.'));
  if (Number.isNaN(val)) return 'Daya Beda Sedang';
  if (val >= 0.4) return 'Daya Beda Baik';
  if (val >= 0.2) return 'Daya Beda Sedang';
  return 'Tidak Dapat Membedakan';
}

export function computeStatusSoal(kesukaranStr: string, dayaBedaStr: string): {
  statusSoal: string;
  keputusan: AnalisisButirRow['keputusan'];
} {
  const tk = parseFloat(kesukaranStr.replace(',', '.'));
  const db = parseFloat(dayaBedaStr.replace(',', '.'));
  if (!Number.isNaN(db) && db < 0.2) {
    return { statusSoal: 'Soal Ditolak', keputusan: 'Dibuang' };
  }
  if (!Number.isNaN(db) && db >= 0.4 && (Number.isNaN(tk) || (tk >= 0.25 && tk <= 0.9))) {
    return { statusSoal: 'Soal Baik', keputusan: 'Dipakai' };
  }
  if (!Number.isNaN(db) && db >= 0.3 && !Number.isNaN(tk) && tk > 0.7) {
    return { statusSoal: 'Soal Diterima & Perbaiki', keputusan: 'Revisi' };
  }
  return { statusSoal: 'Soal Diperbaiki', keputusan: 'Revisi' };
}

export function computeRataRataRow(row: DaftarNilaiRow): number {
  const scores = [
    row.prtk1,
    row.for1,
    row.prtk2,
    row.for2,
    row.prtk3,
    row.for3,
    row.prtk4,
    row.for4,
    row.prtk5,
    row.for5,
  ].filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (scores.length === 0) return row.nilai || 0;
  return Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length);
}

export function computeNilaiAkhirRow(row: DaftarNilaiRow): number {
  const rata =
    typeof row.rataRataNilai === 'number' && !Number.isNaN(row.rataRataNilai)
      ? row.rataRataNilai
      : computeRataRataRow(row);
  const parts: number[] = [rata];
  if (typeof row.sts === 'number' && !Number.isNaN(row.sts)) parts.push(row.sts);
  if (typeof row.sas === 'number' && !Number.isNaN(row.sas)) parts.push(row.sas);
  return Math.round(parts.reduce((s, v) => s + v, 0) / parts.length);
}

export function createPenilaianSamplePayload(
  profile: TeacherProfile,
  period: ReportPeriod
): PenilaianPayload {
  const cpText =
    'Pada akhir fase F, peserta didik dapat menganalisis dan mempraktikkan hasil evaluasi keterampilan gerak spesifik, taktik, dan strategi permainan net (bulu tangkis) serta menerapkan peraturan permainan.';

  const kisiData: Array<{
    tp: string;
    materi: string;
    bloom: KisiKisiRow['levelBloom'];
    indikator: string;
  }> = [
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Forehand Grip)',
      bloom: 'C2',
      indikator:
        'Disajikan narasi kesalahan posisi jari saat memegang raket, peserta didik dapat menentukan posisi dasar jari yang tepat pada forehand grip.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Forehand Grip)',
      bloom: 'C3',
      indikator:
        'Disajikan situasi posisi tubuh pemain saat memukul bola dari sisi kanan, peserta didik dapat menentukan jenis pegangan raket yang paling sesuai.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Variasi Pegangan Raket',
      bloom: 'C3',
      indikator:
        'Disajikan skenario latihan perpindahan pegangan raket secara cepat, peserta didik dapat mengidentifikasi tujuan utama dari latihan tersebut.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Servis Pendek',
      bloom: 'C4',
      indikator:
        'Disajikan masalah hasil pukulan servis pendek yang jatuh di belakang area lawan, peserta didik dapat menganalisis penyebab utama kesalahan tersebut.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Servis Pendek',
      bloom: 'C2',
      indikator:
        'Disajikan pertanyaan mengenai servis pendek, peserta didik dapat menjelaskan tujuan utama pelaksanaan servis pendek.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Servis Panjang',
      bloom: 'C2',
      indikator:
        'Disajikan pertanyaan mengenai servis panjang, peserta didik dapat menjelaskan fungsi/tujuan servis panjang dalam permainan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Taktik Servis',
      bloom: 'C3',
      indikator:
        'Disajikan kondisi lawan yang berdiri terlalu dekat dengan net, peserta didik dapat menentukan jenis servis yang efektif dimanfaatkan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Servis Pendek',
      bloom: 'C3',
      indikator:
        'Disajikan narasi tahapan gerakan servis seorang pemain, peserta didik dapat mengidentifikasi jenis teknik servis yang dilakukan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Servis Pendek',
      bloom: 'C3',
      indikator:
        'Disajikan urutan langkah gerak servis (1–5), peserta didik dapat menentukan nama teknik servis yang diuraikan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Evaluasi Servis Pendek',
      bloom: 'C4',
      indikator:
        'Disajikan kasus kesalahan pelaksanaan servis oleh siswa, peserta didik dapat menganalisis teknik dan karakteristik servis yang seharusnya digunakan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Taktik Servis Ganda',
      bloom: 'C3',
      indikator:
        'Disajikan situasi permainan ganda di mana lawan berdiri jauh di belakang, peserta didik dapat menentukan teknik servis yang paling tepat.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Taktik Servis Ganda',
      bloom: 'C3',
      indikator:
        'Disajikan kondisi taktis permainan ganda lawan berdiri dekat net, peserta didik dapat menentukan jenis servis untuk mencegah serangan lawan.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Evaluasi Servis',
      bloom: 'C4',
      indikator:
        'Disajikan situasi kesalahan servis melambung tinggi, peserta didik dapat menganalisis teknik perbaikan servis yang sesuai petunjuk guru.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Evaluasi Keterampilan Servis',
      bloom: 'C4',
      indikator:
        'Disajikan data hasil percobaan 20 kali servis oleh siswa, peserta didik dapat menganalisis jenis teknik servis yang sedang dinilai.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar servis dalam permainan bulu tangkis.',
      materi: 'Evaluasi Keterampilan Servis',
      bloom: 'C4',
      indikator:
        'Disajikan 4 poin permasalahan gerak dalam servis, peserta didik dapat menentukan keterampilan spesifik yang perlu dievaluasi.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (American Grip)',
      bloom: 'C2',
      indikator:
        'Disajikan deskripsi posisi memegang raket seperti pemukul kasur, peserta didik dapat menentukan jenis pegangan raket yang dimaksud.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Forehand Grip)',
      bloom: 'C2',
      indikator:
        'Disajikan arahan guru untuk memegang raket seperti berjabat tangan, peserta didik dapat memilih nama teknik pegangan yang benar.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Forehand Grip)',
      bloom: 'C3',
      indikator:
        'Disajikan 4 karakteristik pegangan raket, peserta didik dapat mengidentifikasi jenis pegangan yang sesuai dengan karakteristik tersebut.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Backhand Grip)',
      bloom: 'C3',
      indikator:
        'Disajikan kondisi pemain menerima bola di sisi berlawanan dengan tangan raket, peserta didik dapat menentukan jenis pegangan raket yang tepat.',
    },
    {
      tp: 'Menganalisis dan mempraktikkan teknik dasar memegang raket (grip) dalam permainan bulu tangkis.',
      materi: 'Pegangan Raket (Backhand Grip)',
      bloom: 'C4',
      indikator:
        'Disajikan narasi pengamatan dua siswa dengan teknik pegangan berbeda, peserta didik dapat menganalisis pegangan yang sesuai untuk pukulan backhand.',
    },
    {
      tp: 'Menganalisis dan menerapkan peraturan perolehan poin (rally point) dalam permainan bulu tangkis.',
      materi: 'Sistem Perolehan Poin (Rally Point)',
      bloom: 'C3',
      indikator:
        'Disajikan situasi perubahan skor pada pertandingan tunggal, peserta didik dapat menentukan konsekuensi poin dan hak servis sesuai sistem rally point.',
    },
    {
      tp: 'Menganalisis dan menerapkan peraturan perolehan poin (rally point) dalam permainan bulu tangkis.',
      materi: 'Peraturan Game / Deuce',
      bloom: 'C3',
      indikator:
        'Disajikan situasi skor imbang 20–20 (deuce), peserta didik dapat menentukan skor akhir pemenang game setelah meraih dua poin berturut-turut.',
    },
    {
      tp: 'Menganalisis dan menerapkan peraturan posisi servis dalam permainan bulu tangkis.',
      materi: 'Aturan Posisi Lapangan Servis',
      bloom: 'C3',
      indikator:
        'Disajikan kondisi skor server genap (12–9) pada tunggal, peserta didik dapat menentukan area/posisi lapangan tempat servis dilakukan.',
    },
    {
      tp: 'Menganalisis dan menerapkan peraturan posisi servis dalam permainan bulu tangkis.',
      materi: 'Aturan Posisi Lapangan Servis',
      bloom: 'C4',
      indikator:
        'Disajikan alur perkembangan skor pertandingan, peserta didik dapat menganalisis posisi area servis pemain berdasarkan perolehan skor ganjil (skor 3).',
    },
    {
      tp: 'Menganalisis dan menerapkan peraturan posisi servis dalam permainan bulu tangkis.',
      materi: 'Aturan Posisi Lapangan Servis',
      bloom: 'C4',
      indikator:
        'Disajikan perubahan skor pemain dari 14 menjadi 15, peserta didik dapat menganalisis posisi lapangan untuk servis berikutnya berdasarkan poin terbaru.',
    },
  ];

  const kisiKisiRows: KisiKisiRow[] = kisiData.map((d, idx) => ({
    id: `kk_sample_${idx + 1}`,
    nomorSoal: String(idx + 1),
    capaianPembelajaran: cpText,
    tujuanPembelajaran: d.tp,
    materiPokok: d.materi,
    indikatorSoal: d.indikator,
    levelBloom: d.bloom,
    levelKognitifLabel: bloomToLevelLabel(d.bloom),
    tingkatKesukaran: d.bloom === 'C4' ? 'Sulit' : d.bloom === 'C3' ? 'Sedang' : 'Mudah',
    bentukSoal: 'Pilihan Ganda',
  }));

  const soalFormatifItems: SoalFormatifItem[] = [
    {
      id: 'sf_1',
      nomorSoal: '1',
      pertanyaan:
        'Saat melakukan forehand grip, seorang siswa menempatkan ibu jari dan telunjuk dengan posisi yang tidak tepat sehingga raket sulit dikontrol. Posisi dasar yang seharusnya dibentuk oleh ibu jari dan telunjuk adalah . . . .',
      pilihanA: 'Huruf X',
      pilihanB: 'Huruf O',
      pilihanC: 'Huruf V',
      pilihanD: 'Huruf T',
      pilihanE: 'Garis lurus',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_2',
      nomorSoal: '2',
      pertanyaan:
        'Seorang pemain akan melakukan pukulan forehand dari sisi kanan tubuh. Pegangan raket yang paling sesuai untuk mendukung pukulan tersebut adalah . . . .',
      pilihanA: 'Forehand grip',
      pilihanB: 'Backhand grip',
      pilihanC: 'American grip',
      pilihanD: 'Pencil grip',
      pilihanE: 'Reverse grip',
      kunciJawaban: 'A',
    },
    {
      id: 'sf_3',
      nomorSoal: '3',
      pertanyaan:
        'Dalam latihan bulutangkis, guru meminta siswa mengubah posisi pegangan dari forehand ke backhand dengan cepat. Tujuan utama latihan tersebut adalah . . . .',
      pilihanA: 'Meningkatkan kemampuan mengganti pegangan sesuai arah pukulan.',
      pilihanB: 'Membuat siswa memukul shuttlecock lebih keras.',
      pilihanC: 'Mengurangi pergerakan kaki.',
      pilihanD: 'Meningkatkan tinggi lompatan.',
      pilihanE: 'Mengurangi penggunaan pergelangan tangan.',
      kunciJawaban: 'A',
    },
    {
      id: 'sf_4',
      nomorSoal: '4',
      pertanyaan:
        'Seorang siswa melakukan servis pendek, tetapi shuttlecock selalu jatuh terlalu jauh di belakang area servis lawan. Kesalahan utama yang kemungkinan dilakukan siswa tersebut adalah . . . .',
      pilihanA: 'Tenaga pukulan terlalu besar.',
      pilihanB: 'Posisi kaki terlalu dekat dengan net.',
      pilihanC: 'Pegangan raket terlalu longgar.',
      pilihanD: 'Shuttlecock dipukul terlalu pelan.',
      pilihanE: 'Posisi badan terlalu rendah.',
      kunciJawaban: 'A',
    },
    {
      id: 'sf_5',
      nomorSoal: '5',
      pertanyaan: 'Tujuan utama melakukan servis pendek dalam permainan bulutangkis adalah . . . .',
      pilihanA: 'Mengarahkan shuttlecock tinggi ke belakang lapangan lawan.',
      pilihanB: 'Mengarahkan shuttlecock sedekat mungkin dengan area depan lapangan lawan.',
      pilihanC: 'Memukul shuttlecock keluar lapangan.',
      pilihanD: 'Membuat shuttlecock bergerak sejajar dengan lantai.',
      pilihanE: 'Mengarahkan shuttlecock ke tubuh sendiri.',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_6',
      nomorSoal: '6',
      pertanyaan: 'Servis panjang dalam permainan bulutangkis biasanya digunakan untuk . . . .',
      pilihanA: 'Mengarahkan shuttlecock dekat dengan net.',
      pilihanB: 'Mengarahkan shuttlecock tinggi dan jauh ke belakang lapangan lawan.',
      pilihanC: 'Membuat shuttlecock jatuh sebelum melewati net.',
      pilihanD: 'Mengarahkan shuttlecock keluar lapangan.',
      pilihanE: 'Menghentikan rally secara langsung.',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_7',
      nomorSoal: '7',
      pertanyaan:
        'Seorang pemain melihat lawannya berdiri terlalu dekat dengan net. Untuk memanfaatkan posisi tersebut, jenis servis yang dapat digunakan adalah . . . .',
      pilihanA: 'Servis pendek saja',
      pilihanB: 'Servis tinggi/panjang ke belakang',
      pilihanC: 'Servis menyamping keluar lapangan',
      pilihanD: 'Servis ke arah net',
      pilihanE: 'Servis dengan shuttlecock dipukul ke bawah',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_8',
      nomorSoal: '8',
      pertanyaan:
        'Saat melakukan servis, Rani berdiri dengan posisi kaki yang stabil. Shuttlecock dipegang di depan badan, kemudian raket diayunkan dengan gerakan yang terkontrol sehingga shuttlecock melintas tipis di atas net dan jatuh dekat garis servis depan lawan. Teknik yang dilakukan Rani adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Smash',
      pilihanC: 'Servis pendek',
      pilihanD: 'Lob',
      pilihanE: 'Drive',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_9',
      nomorSoal: '9',
      pertanyaan:
        'Perhatikan rangkaian gerakan berikut: (1) berdiri dalam posisi siap, (2) salah satu kaki berada di depan, (3) shuttlecock dipegang di depan badan, (4) raket diayunkan secara pendek dan terkontrol, (5) shuttlecock diarahkan rendah melewati net menuju area depan lawan. Berdasarkan rangkaian tersebut, teknik yang tepat adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Servis pendek',
      pilihanC: 'Smash',
      pilihanD: 'Clear',
      pilihanE: 'Drive',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_10',
      nomorSoal: '10',
      pertanyaan:
        'Dalam latihan, Budi diminta melakukan servis agar shuttlecock melewati net dengan lintasan rendah dan jatuh dekat garis servis depan. Namun, Budi memukul terlalu kuat sehingga shuttlecock melambung tinggi dan jatuh jauh di belakang lapangan lawan. Teknik yang seharusnya digunakan Budi beserta karakteristik utamanya adalah ....',
      pilihanA: 'Servis panjang dengan pukulan keras',
      pilihanB: 'Smash dengan ayunan maksimal',
      pilihanC: 'Servis pendek dengan ayunan terkontrol dan lintasan rendah',
      pilihanD: 'Lob dengan arah tinggi ke belakang',
      pilihanE: 'Drive dengan pukulan mendatar cepat',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_11',
      nomorSoal: '11',
      pertanyaan:
        'Dalam pertandingan ganda, lawan berada cukup jauh dari garis depan area servis. Pemain kemudian berusaha melakukan servis dengan lintasan rendah dan menempatkan shuttlecock sedekat mungkin dengan garis servis depan agar lawan tidak mudah melakukan serangan. Teknik yang paling tepat berdasarkan situasi tersebut adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Smash',
      pilihanC: 'Servis pendek',
      pilihanD: 'Lob',
      pilihanE: 'Drive',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_12',
      nomorSoal: '12',
      pertanyaan:
        'Dalam pertandingan ganda, lawan berdiri cukup dekat dengan garis servis depan. Pemain ingin memulai reli dengan membuat shuttlecock melewati net serendah mungkin dan jatuh dekat area servis depan lawan. Teknik yang paling tepat adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Smash',
      pilihanC: 'Servis pendek',
      pilihanD: 'Lob',
      pilihanE: 'Drive',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_13',
      nomorSoal: '13',
      pertanyaan:
        'Bacalah situasi berikut. Rani melakukan servis dengan ayunan raket terlalu kuat sehingga shuttlecock melambung tinggi dan jatuh jauh di belakang area lawan. Guru meminta Rani memperbaiki gerakannya agar shuttlecock bergerak rendah dan tidak mudah diserang. Teknik yang sesuai dengan tujuan tersebut adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Servis pendek',
      pilihanC: 'Smash',
      pilihanD: 'Clear',
      pilihanE: 'Drop shot',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_14',
      nomorSoal: '14',
      pertanyaan:
        'Pada latihan, seorang siswa melakukan 20 kali percobaan servis. Sebanyak 16 shuttlecock berhasil melewati net dengan lintasan rendah dan jatuh di area servis depan yang dituju. Teknik yang sedang dinilai oleh guru adalah ....',
      pilihanA: 'Servis panjang',
      pilihanB: 'Backhand',
      pilihanC: 'Servis pendek',
      pilihanD: 'Smash',
      pilihanE: 'Lob',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_15',
      nomorSoal: '15',
      pertanyaan:
        'Perhatikan masalah berikut: (1) posisi badan kurang seimbang, (2) ayunan raket terlalu besar, (3) shuttlecock dipukul terlalu keras, dan (4) shuttlecock sering melambung terlalu tinggi. Berdasarkan masalah tersebut, keterampilan yang perlu dievaluasi secara khusus agar shuttlecock jatuh pendek di area depan lawan adalah ....',
      pilihanA: 'Smash',
      pilihanB: 'Servis panjang',
      pilihanC: 'Servis pendek',
      pilihanD: 'Drive',
      pilihanE: 'Lob',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_16',
      nomorSoal: '16',
      pertanyaan:
        'Saat latihan bulu tangkis, seorang siswa akan melakukan pukulan dari sisi depan tubuh. Guru mengamati bahwa posisi tangannya perlu memegang raket menyerupai cara memegang pemukul kasur agar bidang raket relatif tegak. Pegangan yang sesuai dengan situasi tersebut adalah ....',
      pilihanA: 'Backhand grip',
      pilihanB: 'Forehand grip',
      pilihanC: 'American grip',
      pilihanD: 'Pegangan dua tangan',
      pilihanE: 'Pegangan ujung raket',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_17',
      nomorSoal: '17',
      pertanyaan:
        'Adi akan melakukan pukulan dari sisi kanan tubuh. Guru meminta ia menggunakan pegangan raket seperti berjabat tangan agar kontrol raket dan gerak pergelangan lebih leluasa. Teknik pegangan yang tepat adalah …',
      pilihanA: 'Backhand grip',
      pilihanB: 'Forehand grip',
      pilihanC: 'American grip',
      pilihanD: 'Pegangan dua tangan',
      pilihanE: 'Penhold grip',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_18',
      nomorSoal: '18',
      pertanyaan:
        'Perhatikan karakteristik berikut: (1) posisi tangan menyerupai berjabat tangan, (2) sesuai untuk pukulan dari sisi forehand, (3) jari-jari membantu mengontrol raket, dan (4) tidak menggenggam terlalu kaku. Teknik yang dimaksud adalah …',
      pilihanA: 'Backhand grip',
      pilihanB: 'American grip',
      pilihanC: 'Penhold grip',
      pilihanD: 'Forehand grip',
      pilihanE: 'Pegangan dua tangan',
      kunciJawaban: 'D',
    },
    {
      id: 'sf_19',
      nomorSoal: '19',
      pertanyaan:
        'Saat latihan, Bima menerima shuttlecock di sisi berlawanan dengan tangan raketnya. Agar ibu jari dapat membantu menekan bagian belakang pegangan raket dan pukulan lebih terkontrol, teknik pegangan yang paling tepat adalah ....',
      pilihanA: 'Forehand grip',
      pilihanB: 'Backhand grip',
      pilihanC: 'American grip',
      pilihanD: 'Pegangan dua tangan',
      pilihanE: 'Pegangan bebas',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_20',
      nomorSoal: '20',
      pertanyaan:
        'Guru mengamati dua siswa. Siswa A memegang raket seperti berjabat tangan, sedangkan Siswa B menempatkan ibu jari pada bidang belakang pegangan raket untuk membantu dorongan saat melakukan pukulan dari sisi backhand. Berdasarkan pengamatan tersebut, teknik pegangan yang lebih sesuai untuk pukulan backhand adalah ....',
      pilihanA: 'Forehand grip',
      pilihanB: 'Backhand grip',
      pilihanC: 'Pegangan ujung raket',
      pilihanD: 'Pegangan telapak penuh',
      pilihanE: 'Penhold grip',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_21',
      nomorSoal: '21',
      pertanyaan:
        'Dalam pertandingan tunggal, skor pemain A dan B adalah 18–17. Pemain A memenangkan reli berikutnya sehingga skor menjadi 19–17. Berdasarkan sistem rally point, pernyataan yang benar adalah ....',
      pilihanA: 'Pemain A mendapat 2 poin karena memenangkan reli',
      pilihanB: 'Pemain A mendapat 1 poin dan tetap menjadi server',
      pilihanC: 'Pemain A mendapat 1 poin dan server langsung berganti',
      pilihanD: 'Pemain B mendapat 1 poin karena sebelumnya tertinggal',
      pilihanE: 'Reli harus diulang',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_22',
      nomorSoal: '22',
      pertanyaan:
        'Dalam sebuah game, skor mencapai 20–20. Pemain A memenangkan dua reli berturut-turut. Skor akhir game tersebut adalah ....',
      pilihanA: '21–20',
      pilihanB: '22–20',
      pilihanC: '22–21',
      pilihanD: '23–21',
      pilihanE: '30–20',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_23',
      nomorSoal: '23',
      pertanyaan:
        'Dalam pertandingan tunggal, pemain A akan melakukan servis ketika skornya 12–9. Berdasarkan ketentuan posisi servis, pemain A harus melakukan servis dari ....',
      pilihanA: 'Sisi kiri karena skor genap',
      pilihanB: 'Sisi kanan karena skor genap',
      pilihanC: 'Sisi kiri karena skor ganjil',
      pilihanD: 'Sisi kanan karena skor lawan ganjil',
      pilihanE: 'Posisi tengah lapangan',
      kunciJawaban: 'B',
    },
    {
      id: 'sf_24',
      nomorSoal: '24',
      pertanyaan:
        'Perhatikan perubahan skor berikut: 0–0 → 1–0 → 1–1 → 2–1 → 3–1. Pada saat pemain A memiliki skor 3 dan memperoleh hak servis, dari area manakah servis dilakukan?',
      pilihanA: 'Kanan, karena skor sebelumnya genap',
      pilihanB: 'Kanan, karena skor lawan genap',
      pilihanC: 'Kiri, karena skor pemain A ganjil',
      pilihanD: 'Kiri, karena skor lawan ganjil',
      pilihanE: 'Tengah, karena skor berbeda',
      kunciJawaban: 'C',
    },
    {
      id: 'sf_25',
      nomorSoal: '25',
      pertanyaan:
        'Pemain A memiliki skor 14, sedangkan pemain B memiliki skor 12. A memenangkan reli sehingga skor menjadi 15–12. Karena A memenangkan reli, A tetap melakukan servis. Posisi servis A pada reli berikutnya adalah ....',
      pilihanA: 'Kanan, karena skor A sebelumnya 14',
      pilihanB: 'Kiri, karena skor A sekarang 15',
      pilihanC: 'Kanan, karena skor B 12',
      pilihanD: 'Kiri, karena skor B 12',
      pilihanE: 'Tengah karena selisih skor 3',
      kunciJawaban: 'B',
    },
  ];

  const rawAnalisis: Array<[string, string, string, string, string]> = [
    ['0.86', 'Soal Mudah', '0.18', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.75', 'Soal Sedang', '0.50', 'Daya Beda Baik', 'Soal Baik'],
    ['0.93', 'Soal Mudah', '0.14', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.70', 'Soal Sedang', '0.41', 'Daya Beda Baik', 'Soal Baik'],
    ['0.97', 'Soal Mudah', '0.05', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.97', 'Soal Mudah', '0.05', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.75', 'Soal Sedang', '0.41', 'Daya Beda Baik', 'Soal Baik'],
    ['0.90', 'Soal Mudah', '0.18', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.86', 'Soal Mudah', '0.27', 'Daya Beda Sedang', 'Soal Diperbaiki'],
    ['0.93', 'Soal Mudah', '0.14', 'Tidak Dapat Membedakan', 'Soal Ditolak'],
    ['0.79', 'Soal Mudah', '0.41', 'Daya Beda Baik', 'Soal Baik'],
    ['0.81', 'Soal Mudah', '0.36', 'Daya Beda Sedang', 'Soal Diterima & Perbaiki'],
    ['0.81', 'Soal Mudah', '0.36', 'Daya Beda Sedang', 'Soal Diterima & Perbaiki'],
    ['0.89', 'Soal Mudah', '0.42', 'Daya Beda Baik', 'Soal Baik'],
    ['0.70', 'Soal Sedang', '0.40', 'Daya Beda Baik', 'Soal Baik'],
    ['0.65', 'Soal Sedang', '0.23', 'Daya Beda Sedang', 'Soal Diperbaiki'],
    ['0.61', 'Soal Sedang', '0.59', 'Daya Beda Baik', 'Soal Baik'],
    ['0.63', 'Soal Sedang', '0.41', 'Daya Beda Baik', 'Soal Baik'],
    ['0.65', 'Soal Sedang', '0.40', 'Daya Beda Baik', 'Soal Baik'],
    ['0.59', 'Soal Sedang', '0.45', 'Daya Beda Baik', 'Soal Baik'],
    ['0.65', 'Soal Sedang', '0.41', 'Daya Beda Baik', 'Soal Baik'],
    ['0.84', 'Soal Mudah', '0.23', 'Daya Beda Sedang', 'Soal Diperbaiki'],
    ['0.63', 'Soal Sedang', '0.40', 'Daya Beda Baik', 'Soal Baik'],
    ['0.63', 'Soal Sedang', '0.63', 'Daya Beda Baik', 'Soal Baik'],
    ['0.61', 'Soal Sedang', '0.59', 'Daya Beda Baik', 'Soal Baik'],
  ];

  const analisisKuantitatifRows: AnalisisButirRow[] = rawAnalisis.map((row, idx) => ({
    id: `ab_sample_${idx + 1}`,
    nomorSoal: String(idx + 1),
    tingkatKesukaranIndeks: row[0],
    tingkatKesukaranTafsiran: row[1],
    dayaBedaIndeks: row[2],
    dayaBedaTafsiran: row[3],
    statusSoal: row[4],
    validitas: 'Valid',
    reliabilitas: '0.78',
    dayaPembeda: `${row[3]} (${row[2]})`,
    indeksKesukaran: `${row[1]} (${row[0]})`,
    keputusan:
      row[4] === 'Soal Baik' ? 'Dipakai' : row[4] === 'Soal Ditolak' ? 'Dibuang' : 'Revisi',
  }));

  const sampleStudents: Array<{
    nama: string;
    kelas: string;
    p1: number | null;
    f1: number | null;
    p2: number | null;
    f2: number | null;
    rata: number;
  }> = [
    { nama: 'Gede Aditya Peratama', kelas: 'XI 1', p1: 86, f1: 75, p2: 88, f2: 72, rata: 80 },
    { nama: 'Gede Eric Surya Purnama', kelas: 'XI 1', p1: 86, f1: 80, p2: 89, f2: 98, rata: 88 },
    { nama: 'Gede Reynard Dharma Mahardika', kelas: 'XI 1', p1: 86, f1: 75, p2: 86, f2: 92, rata: 85 },
    { nama: 'I Gede Mukiadi', kelas: 'XI 1', p1: 86, f1: 85, p2: 88, f2: 92, rata: 88 },
    { nama: 'I Komang Nova Andriana', kelas: 'XI 1', p1: 86, f1: 70, p2: 86, f2: 52, rata: 74 },
    { nama: 'Ayu Kompiang Juliani', kelas: 'XI 2', p1: 85, f1: 75, p2: 89, f2: 92, rata: 85 },
    { nama: 'Bagus Made Agus Rezza Mahendra', kelas: 'XI 2', p1: 84, f1: 70, p2: 85, f2: 20, rata: 65 },
    { nama: 'Daniella Aprilia Putri', kelas: 'XI 2', p1: 81, f1: 75, p2: 85, f2: 72, rata: 78 },
    { nama: 'Gede Dhipa Putra Dinata', kelas: 'XI 2', p1: 88, f1: 75, p2: 86, f2: 98, rata: 87 },
    { nama: 'Gede Digo Benzu Arta', kelas: 'XI 2', p1: 87, f1: 90, p2: 87, f2: 96, rata: 90 },
    { nama: 'Gede Yudi April Yana', kelas: 'XI 3', p1: 87, f1: 65, p2: 88, f2: 80, rata: 80 },
    { nama: 'Kadek Dwi Buana Arta Suta', kelas: 'XI 3', p1: 87, f1: 60, p2: 88, f2: 68, rata: 76 },
    { nama: 'Komang Sujana Triananda', kelas: 'XI 3', p1: 87, f1: 85, p2: 89, f2: 98, rata: 90 },
    { nama: 'Komang Yuda Pramana', kelas: 'XI 3', p1: 87, f1: 85, p2: 88, f2: 84, rata: 86 },
    { nama: 'Nengah Satria Untara', kelas: 'XI 3', p1: 87, f1: 85, p2: 85, f2: 84, rata: 85 },
  ];

  const daftarNilaiRows: DaftarNilaiRow[] = sampleStudents.map((s, idx) => ({
    id: `dn_sample_${idx + 1}`,
    namaSiswa: s.nama,
    kelas: s.kelas,
    prtk1: s.p1,
    for1: s.f1,
    prtk2: s.p2,
    for2: s.f2,
    prtk3: null,
    for3: null,
    prtk4: null,
    for4: null,
    prtk5: null,
    for5: null,
    rataRataNilai: s.rata,
    sts: null,
    sas: null,
    nilai: s.rata,
    kktpTarget: 75,
    catatan: s.rata >= 75 ? 'Tuntas' : 'Remedial',
  }));

  const schoolName = profile.namaSekolah || 'SMA Negeri 1 Tejakula';

  return {
    identitasPenilaian: {
      judulTes: 'Penilaian Formatif',
      materiPokok: 'Permainan Bulutangkis',
      capaianPembelajaran: cpText,
      bentukSoal: 'Pilihan Ganda',
      jumlahSoal: 25,
      kelasSemester: `XI / ${period.semester || 'Ganjil'}`,
      tpLabels: ['TP. 1', 'TP. 2', 'TP. 3', 'TP. 4', 'TP. 5'],
    },
    kisiKisiMode: 'manual',
    kisiKisiRows,
    kisiKisiAttachment: null,
    telaahSoal: {
      mode: 'manual',
      mataPelajaran: profile.mataPelajaran || 'PJOK',
      jumlahSoal: 25,
      penyusunSoal: profile.namaGuru || 'I Ketut Agus Nova Anggarawan, S.Pd.',
      penelaah: 'Gde Bayu Indrayana, S.Pd.',
      rows: createDefaultTelaahRows(
        25,
        true,
        kisiData.map((d) => d.bloom)
      ),
      attachment: null,
    },
    instrumenSoal: emptyHybridValue(),
    soalFormatifItems,
    analisisKuantitatifMode: 'manual',
    analisisKuantitatifRows,
    analisisKuantitatifSummary:
      'Dari 25 butir soal yang diujikan: 14 soal (56%) dinyatakan Baik/Diterima, 5 soal (20%) Perlu Perbaikan/Diterima & Perbaiki, dan 6 soal (24%) Ditolak/Diganti.',
    analisisKuantitatifAttachment: null,
    daftarNilaiMode: 'manual',
    daftarNilaiRows,
    daftarNilaiAttachment: null,
    rencanaTindakLanjut: emptyHybridValue(),
    rencanaTindakLanjut4F: {
      judulRtl: 'HASIL ANALISIS FORMATIF MATERI PERMAINAN BULUTANGKIS',
      fact: `Pembelajaran materi Permainan Bulutangkis pada murid Kelas XI ${schoolName} diawali dengan pemberian materi teori dasar (teknik pegangan raket, servis, footwork, variasi pukulan, hingga aturan permainan) yang dipadukan dengan sesi praktik di lapangan. Untuk mengukur sejauh mana pemahaman murid setelah rangkaian pembelajaran tersebut, dilaksanakan Penilaian Formatif menggunakan tes pilihan ganda sebanyak 25 butir soal yang diikuti oleh 82 murid. Dari proses pengolahan data, terlihat bahwa sebagian besar murid memahami konsep materi dengan baik. Namun, secara kualitas instrumen, beberapa soal ternyata terlalu mudah dan belum mampu membedakan kemampuan murid. Secara rinci, hasil analisis instrumen menunjukkan bahwa 14 Soal (56%) dinyatakan Baik/Diterima, 5 Soal (20%) dinyatakan Perlu Perbaikan, dan 6 Soal (24%) dinyatakan Ditolak/Diganti.`,
      feeling:
        'Saya merasa lega dan bangga saat melihat fakta bahwa sebagian besar murid mampu menguasai konsep-konsep dasar permainan bulutangkis dengan baik. Tingginya ketuntasan murid pada mayoritas butir soal memberikan konfirmasi positif bahwa proses transformasi materi, baik saat penjelasan teori maupun peragaan teknik di lapangan berhasil diserap dengan optimal oleh murid. Ada momen ditemukannya kekeliruan kalkulasi di awal, ditambah dengan kenyataan bahwa terdapat 6 butir soal yang ditolak karena tidak memiliki daya beda, menghadirkan rasa tergugah untuk mengevaluasi diri secara mendalam. Hal ini menyadarkan saya bahwa kompetensi seorang guru tidak hanya diuji dari kelihaian mengajar di lapangan, tetapi juga dari ketelitian akademis serta kejujuran dalam mengolah data evaluasi.\n\nKegagalan beberapa butir soal dalam membedakan kelompok murid atas dan bawah tidak membuat saya berkecil hati, melainkan justru membangkitkan dorongan moral dan antusiasme baru. Ada rasa penasaran dan tantangan profesional untuk lebih mengasah keterampilan dalam merumuskan instrumen tes—khususnya dalam merancang opsi pengecoh (distractor) yang lebih logis, rasional, dan berbobot di masa mendatang.',
      finding:
        'Saya memahami bahwa sebuah tes ujian tidak hanya bertugas menentukan siapa yang tuntas dan belum tuntas, tetapi juga harus mampu melihat perbedaan tingkat pemahaman antar murid. Soal yang terlalu mudah memang membuat murid percaya diri, namun jika daya bedanya rendah, saya sebagai guru tidak bisa membedakan mana murid yang benar-benar paham konsep dan mana yang hanya sekadar beruntung saat menebak jawaban.\n\nTingginya tingkat pemahaman murid pada sebagian besar materi menunjukkan bahwa penggabungan penjelasan teori dengan praktik langsung di lapangan sangat efektif. Murid jadi lebih mudah menangkap dan mengingat konsep materi bulutangkis ketika mereka pernah mencoba dan melihatnya sendiri saat berolahraga.',
      futureBankSoal:
        '1. Mengarsipkan soal berkualitas: Sebanyak 14 soal yang terbukti baik akan langsung disimpan secara rapi ke dalam bank soal sekolah. Soal-soal ini dapat digunakan kembali pada penilaian sumatif akhir semester mendatang tanpa perlu diubah lagi.\n2. Memperbaiki pilihan jawaban pengecoh: Sebanyak 5 soal yang membutuhkan perbaikan akan diriset ulang. Bagian pilihan jawaban yang terlalu mudah ditebak atau kurang masuk akal akan diganti dengan pilihan yang lebih rasional, sehingga murid dituntut untuk benar-benar berpikir sebelum menjawab.\n3. Mengganti soal yang ditolak dengan soal berkualitas tinggi: Sebanyak 6 soal yang ditolak akan dihapus sepenuhnya. Sebagai gantinya, saya akan menyusun soal-soal baru dengan tingkat kesulitan sedang dan memasukkan soal berbasis analisa (HOTS) agar murid terbiasa mengasah kemampuan berpikir kritis.',
      futureStrategiLapangan:
        '1. Pengayaan yang bervariasi untuk murid yang paham: Bagi murid-murid yang nilainya sudah tuntas dan memahami materi dengan baik, saya akan memberikan materi pengayaan berupa analisis taktik pertandingan (seperti strategi menyerang dan bertahan pada permainan tunggal maupun ganda) agar minat dan keterampilan mereka terus berkembang.\n2. Review dan penguatan konsep dasar: Untuk materi-materi yang diwakili oleh 6 soal yang ditolak, saya akan menyediakan waktu singkat di awal pertemuan berikutnya untuk mengulas kembali konsep dasarnya secara sekilas di lapangan. Hal ini bertujuan agar tidak ada murid yang tertinggal sebelum kita masuk ke materi olahraga selanjutnya.',
    },
    dokumentasiFoto: [],
  };
}
