import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  calculateCompletion,
  type AnyReportPayload,
  type CoverData,
  type PerangkatItem,
  type PerangkatKind,
  type ReportKey,
  type ReportPeriod,
  type SikepoReportDoc,
  type TeacherProfile,
} from '../types/sikepo';

function clip(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

export async function fetchTeacherProfile(uid: string): Promise<TeacherProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      email: String(d.email || ''),
      namaGuru: String(d.namaGuru || ''),
      nip: String(d.nip || ''),
      mataPelajaran: String(d.mataPelajaran || ''),
      faseKelas: String(d.faseKelas || ''),
      dinasProvinsi: String(d.dinasProvinsi || ''),
      namaSekolah: String(d.namaSekolah || ''),
      npsn: String(d.npsn || ''),
      nss: String(d.nss || ''),
      alamatSekolah: String(d.alamatSekolah || ''),
      websiteSekolah: String(d.websiteSekolah || ''),
      emailSekolah: String(d.emailSekolah || ''),
      teleponSekolah: String(d.teleponSekolah || ''),
      kodePos: String(d.kodePos || ''),
      kota: String(d.kota || ''),
      namaKepalaSekolah: String(d.namaKepalaSekolah || ''),
      nipKepalaSekolah: String(d.nipKepalaSekolah || ''),
      logoKiri: d.logoKiri || null,
      logoKanan: d.logoKanan || null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertTeacherProfile(profile: TeacherProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  const docRef = doc(db, 'users', profile.uid);
  try {
    const existing = await getDoc(docRef);
    const sanitized = {
      email: clip(profile.email, 160),
      namaGuru: clip(profile.namaGuru, 150) || 'Guru Pengampu',
      nip: clip(profile.nip, 60),
      mataPelajaran: clip(profile.mataPelajaran, 150),
      faseKelas: clip(profile.faseKelas, 80),
      dinasProvinsi: clip(profile.dinasProvinsi, 180),
      namaSekolah: clip(profile.namaSekolah, 180) || 'Sekolah Indonesia',
      npsn: clip(profile.npsn, 30),
      nss: clip(profile.nss, 40),
      alamatSekolah: clip(profile.alamatSekolah, 300),
      websiteSekolah: clip(profile.websiteSekolah, 160),
      emailSekolah: clip(profile.emailSekolah, 160),
      teleponSekolah: clip(profile.teleponSekolah, 60),
      kodePos: clip(profile.kodePos, 20),
      kota: clip(profile.kota, 100),
      namaKepalaSekolah: clip(profile.namaKepalaSekolah, 150),
      nipKepalaSekolah: clip(profile.nipKepalaSekolah, 60),
      logoKiri: profile.logoKiri || null,
      logoKanan: profile.logoKanan || null,
    };

    if (!existing.exists()) {
      await setDoc(docRef, {
        uid: profile.uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listReportPeriods(uid: string): Promise<ReportPeriod[]> {
  const path = `users/${uid}/periods`;
  try {
    const q = query(
      collection(db, 'users', uid, 'periods'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(24)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId || uid),
        tahunAjaran: String(d.tahunAjaran || '2026/2027'),
        semester: d.semester === 'Genap' ? 'Genap' : 'Ganjil',
        bulan: String(d.bulan || 'Desember 2026'),
        label: String(d.label || `${d.semester} ${d.tahunAjaran} - ${d.bulan}`),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReportPeriod(
  uid: string,
  input: Omit<ReportPeriod, 'id' | 'ownerId'>
): Promise<ReportPeriod> {
  const periodId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/periods/${periodId}`;
  const periodData = {
    ownerId: uid,
    tahunAjaran: clip(input.tahunAjaran, 30) || '2026/2027',
    semester: input.semester === 'Genap' ? ('Genap' as const) : ('Ganjil' as const),
    bulan: clip(input.bulan, 50) || 'Desember 2026',
    label: clip(input.label, 120) || `${input.semester} ${input.tahunAjaran} · ${input.bulan}`,
  };
  try {
    await setDoc(doc(db, 'users', uid, 'periods', periodId), {
      ...periodData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: periodId, ...periodData };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listPeriodReports(
  uid: string,
  periodId: string
): Promise<Partial<Record<ReportKey, SikepoReportDoc>>> {
  const path = `users/${uid}/periods/${periodId}/reports`;
  try {
    const q = query(
      collection(db, 'users', uid, 'periods', periodId, 'reports'),
      where('ownerId', '==', uid),
      limit(10)
    );
    const snap = await getDocs(q);
    const result: Partial<Record<ReportKey, SikepoReportDoc>> = {};
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      const key = d.reportKey as ReportKey;
      result[key] = {
        ownerId: String(d.ownerId || uid),
        reportKey: key,
        completionPercent: typeof d.completionPercent === 'number' ? d.completionPercent : 0,
        cover: d.cover as CoverData,
        payload: d.payload as AnyReportPayload,
      };
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSikepoReport(
  uid: string,
  periodId: string,
  reportKey: ReportKey,
  cover: CoverData,
  payload: AnyReportPayload
): Promise<number> {
  const path = `users/${uid}/periods/${periodId}/reports/${reportKey}`;
  const docRef = doc(db, 'users', uid, 'periods', periodId, 'reports', reportKey);
  const completionPercent = calculateCompletion(reportKey, payload);

  const cleanCover: CoverData = {
    coverMode: cover.coverMode === 'upload' ? 'upload' : 'auto',
    coverAttachment: cover.coverAttachment || null,
    judulLaporan: clip(cover.judulLaporan, 160) || 'LAPORAN SIKEPO',
    subJudul: clip(cover.subJudul, 180),
    kelasRombel: clip(cover.kelasRombel, 100),
    tanggalPengesahan: clip(cover.tanggalPengesahan, 40),
  };

  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ownerId: uid,
        reportKey,
        completionPercent,
        cover: cleanCover,
        payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        completionPercent,
        cover: cleanCover,
        payload,
        updatedAt: serverTimestamp(),
      });
    }
    return completionPercent;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==========================================
// PERANGKAT AJAR (Modul Ajar, LKM, Penilaian)
// ==========================================

export async function listPerangkatAjar(uid: string): Promise<PerangkatItem[]> {
  const path = `users/${uid}/perangkat`;
  try {
    const q = query(
      collection(db, 'users', uid, 'perangkat'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId || uid),
        kind: d.kind as PerangkatKind,
        title: String(d.title || 'Tanpa Judul'),
        data: d.data as PerangkatItem['data'],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePerangkatAjar(
  uid: string,
  item: PerangkatItem
): Promise<PerangkatItem> {
  const docId = item.id || `pr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/perangkat/${docId}`;
  const docRef = doc(db, 'users', uid, 'perangkat', docId);
  const title = clip(item.title, 180) || 'Perangkat Ajar';

  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ownerId: uid,
        kind: item.kind,
        title,
        data: item.data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        title,
        data: item.data,
        updatedAt: serverTimestamp(),
      });
    }
    return { ...item, id: docId, ownerId: uid, title };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePerangkatAjar(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/perangkat/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'perangkat', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
