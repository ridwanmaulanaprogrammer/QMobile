import { ModulePlaceholder } from '@/shared/components/ModulePlaceholder';

export function LibraryScreen() {
  return (
    <ModulePlaceholder
      color="#28599D"
      backgroundColor="#E7F0FD"
      description="Jelajahi koleksi buku digital sekolah, pinjam, dan baca langsung dari perangkat Anda."
      highlights={[
        'Katalog buku digital sekolah',
        'Peminjaman dan riwayat bacaan',
        'Rekomendasi bacaan mingguan',
      ]}
      icon="library-outline"
      title="Perpustakaan"
    />
  );
}
