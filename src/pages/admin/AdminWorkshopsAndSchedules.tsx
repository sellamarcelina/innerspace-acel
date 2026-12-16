import React, { useState } from 'react';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { SessionStatusLabel } from '../../components/StatusIndicator';
import { StudioImage } from '../../components/StudioImage';
import { useStudio } from '../../context/StudioContext';
import { STUDIO_IMAGES } from '../../data/seedData';
import { Workshop, WorkshopSession } from '../../types/workshop';
import { formatIDR, formatReadableDate } from '../../utils/formatters';

export const AdminWorkshopManagement: React.FC = () => {
  const { db, saveWorkshop, deleteWorkshop, pushToast } = useStudio();

  const [editingWorkshop, setEditingWorkshop] = useState<Workshop | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Workshop | null>(null);

  const [formState, setFormState] = useState({
    title: '',
    subtitle: '',
    description: '',
    imageUrl: STUDIO_IMAGES.lotus,
    duration: '2.5 Hours',
    price: 385000,
    level: 'Beginner Friendly',
    curriculumText: '',
    facilitiesText: '',
    isActive: true,
    featured: true,
  });

  const openCreateModal = () => {
    setEditingWorkshop(null);
    setFormState({
      title: '',
      subtitle: '',
      description: '',
      imageUrl: STUDIO_IMAGES.lotus,
      duration: '2.5 Hours',
      price: 385000,
      level: 'Beginner Friendly',
      curriculumText:
        'Introduction to cheesecake\nIngredient preparation\nCheesecake preparation and assembly\nTopping and decoration\nPackaging and presentation',
      facilitiesText:
        'Seluruh bahan pembuatan cheesecake\nPeralatan baking selama workshop\nPackaging hasil karya\nRecipe guide\nHands-on mentoring',
      isActive: true,
      featured: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ws: Workshop) => {
    setEditingWorkshop(ws);
    setFormState({
      title: ws.title,
      subtitle: ws.subtitle,
      description: ws.description,
      imageUrl: ws.imageUrl,
      duration: ws.duration,
      price: ws.price,
      level: ws.level,
      curriculumText: ws.curriculum.join('\n'),
      facilitiesText: ws.facilities.join('\n'),
      isActive: ws.isActive,
      featured: ws.featured,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('error', 'Format File Tidak Valid', 'Unggah file gambar JPG/PNG.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((p) => ({ ...p, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.description.trim()) {
      pushToast('error', 'Lengkapi Data Workshop', 'Judul dan deskripsi wajib diisi.');
      return;
    }

    saveWorkshop({
      id: editingWorkshop?.id,
      title: formState.title.trim(),
      subtitle: formState.subtitle.trim() || 'Creative Cheesecake Class',
      description: formState.description.trim(),
      imageUrl: formState.imageUrl,
      duration: formState.duration.trim(),
      price: Math.max(0, Number(formState.price) || 0),
      level: formState.level.trim() || 'All Levels',
      curriculum: formState.curriculumText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      facilities: formState.facilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: formState.isActive,
      featured: formState.featured,
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Workshop Management
          </h2>
          <p className="text-sm text-[#59604d]">
            Kelola kelas cheesecake, materi, harga tiket, fasilitas, dan status pendaftaran.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Workshop</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {db.workshops.map((ws) => (
          <div
            key={ws.id}
            className="rounded-2xl bg-white border border-[#22261c]/10 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-16/10 bg-[#ede4d8] relative">
                <StudioImage
                  src={ws.imageUrl}
                  alt={ws.title}
                  className="w-full h-full"
                  fallbackTitle={ws.title}
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#59604d]">
                    {ws.duration} · {ws.level}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold ${
                      ws.isActive
                        ? 'bg-[#dce8b8] text-[#4b7011]'
                        : 'bg-[#ede4d8] text-[#59604d]'
                    }`}
                  >
                    {ws.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-[#22261c]">{ws.title}</h3>
                <p className="text-xs text-[#59604d] line-clamp-2">{ws.description}</p>
                <p className="text-base font-bold text-[#5e8a17] tabular-nums pt-1">
                  {formatIDR(ws.price)}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#22261c]/10 flex items-center justify-between gap-2 bg-[#f6f0e8]/50">
              <button
                type="button"
                onClick={() =>
                  saveWorkshop({ ...ws, isActive: !ws.isActive })
                }
                className="text-xs font-semibold text-[#59604d] hover:text-[#22261c]"
              >
                {ws.isActive ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(ws)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#22261c]/15 text-xs font-semibold hover:bg-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ws)}
                  className="p-1.5 rounded-lg border border-[#d94d86]/30 text-[#d94d86] hover:bg-[#f3a2c4]/25"
                  aria-label={`Delete ${ws.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Workshop Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 sm:p-8 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-2xl font-bold text-[#22261c]">
              {editingWorkshop ? 'Edit Workshop' : 'Tambah Workshop Baru'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Nama Workshop *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Subjudul
                  </label>
                  <input
                    type="text"
                    value={formState.subtitle}
                    onChange={(e) => setFormState((p) => ({ ...p, subtitle: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Deskripsi *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Harga Tiket (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formState.price}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, price: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Durasi
                  </label>
                  <input
                    type="text"
                    value={formState.duration}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, duration: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Level
                  </label>
                  <input
                    type="text"
                    value={formState.level}
                    onChange={(e) => setFormState((p) => ({ ...p, level: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                  Foto Workshop
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={formState.imageUrl}
                    alt="Preview"
                    className="w-20 h-14 rounded-xl object-cover border border-[#22261c]/15"
                  />
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#22261c]/15 text-xs font-semibold cursor-pointer hover:bg-[#dce8b8]/30">
                    <Upload className="w-3.5 h-3.5 text-[#5e8a17]" />
                    <span>Upload Foto Baru</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <select
                    value={formState.imageUrl}
                    onChange={(e) => setFormState((p) => ({ ...p, imageUrl: e.target.value }))}
                    className="px-3 py-2 rounded-xl bg-white border border-[#22261c]/15 text-xs"
                  >
                    <option value={STUDIO_IMAGES.lotus}>Preset: Lotus Cheesecake</option>
                    <option value={STUDIO_IMAGES.berry}>Preset: Berry Swirl</option>
                    <option value={STUDIO_IMAGES.pistachio}>Preset: Matcha Pistachio</option>
                    <option value={STUDIO_IMAGES.piping}>Preset: Piping Session</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Materi (1 per baris)
                  </label>
                  <textarea
                    rows={5}
                    value={formState.curriculumText}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, curriculumText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#22261c]/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Fasilitas Peserta (1 per baris)
                  </label>
                  <textarea
                    rows={5}
                    value={formState.facilitiesText}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, facilitiesText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#22261c]/15 text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#22261c] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) => setFormState((p) => ({ ...p, isActive: e.target.checked }))}
                  className="rounded"
                />
                <span>Aktifkan pendaftaran workshop ini</span>
              </label>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#22261c]/15 text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
                >
                  Simpan Workshop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Workshop?"
        description={`Workshop "${deleteTarget?.title}" dan seluruh jadwal sesinya akan dihapus dari daftar aktif.`}
        confirmLabel="Hapus Workshop"
        tone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteWorkshop(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

export const AdminScheduleManagement: React.FC = () => {
  const { db, getSessionAvailability, saveSession, deleteSession, pushToast } = useStudio();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<WorkshopSession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkshopSession | null>(null);

  const [form, setForm] = useState({
    workshopId: db.workshops[0]?.id || '',
    sessionName: '',
    date: '2027-01-30',
    timeRange: '10:00 - 12:30 WIB',
    duration: '2.5 Hours',
    location: db.settings.studioAddress,
    quota: 10,
    isClosed: false,
  });

  const openCreate = () => {
    setEditingSession(null);
    setForm({
      workshopId: db.workshops[0]?.id || '',
      sessionName: '',
      date: '2027-01-30',
      timeRange: '10:00 - 12:30 WIB',
      duration: '2.5 Hours',
      location: db.settings.studioAddress,
      quota: 10,
      isClosed: false,
    });
    setIsModalOpen(true);
  };

  const openEdit = (session: WorkshopSession) => {
    setEditingSession(session);
    setForm({
      workshopId: session.workshopId,
      sessionName: session.sessionName,
      date: session.date,
      timeRange: session.timeRange,
      duration: session.duration,
      location: session.location,
      quota: session.quota,
      isClosed: session.isClosed,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.workshopId || !form.sessionName.trim() || !form.date) {
      pushToast('error', 'Data Belum Lengkap', 'Pilih workshop, nama sesi, dan tanggal.');
      return;
    }
    saveSession({
      id: editingSession?.id,
      ...form,
      sessionName: form.sessionName.trim(),
      quota: Math.max(1, Number(form.quota) || 1),
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Schedule Management
          </h2>
          <p className="text-sm text-[#59604d]">
            Atur sesi tanggal, waktu, kuota peserta, dan status penutupan pendaftaran secara real-time.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Sesi</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#22261c]/10 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#22261c]/10 text-xs font-semibold text-[#59604d] bg-[#f6f0e8]/60">
              <th className="py-3.5 px-4">Sesi & Kelas</th>
              <th className="py-3.5 px-4">Tanggal & Jam</th>
              <th className="py-3.5 px-4">Lokasi</th>
              <th className="py-3.5 px-4 text-right">Confirmed / Kuota</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#22261c]/10 text-sm">
            {db.sessions
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((session) => {
                const ws = db.workshops.find((w) => w.id === session.workshopId);
                const avail = getSessionAvailability(session.id);

                return (
                  <tr key={session.id} className="hover:bg-[#f6f0e8]/40">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#22261c]">{session.sessionName}</p>
                      <p className="text-xs text-[#5e8a17]">{ws?.title || 'Deleted Workshop'}</p>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">
                      <p className="text-[#22261c]">
                        {session.dayName}, {formatReadableDate(session.date)}
                      </p>
                      <p className="text-xs text-[#59604d]">{session.timeRange}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#59604d] max-w-[200px]">
                      {session.location}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <span className="font-bold text-[#22261c]">
                        {avail.confirmedSeats}
                      </span>{' '}
                      / {session.quota}
                      {avail.pendingSeats > 0 && (
                        <span className="block text-xs text-[#d94d86]">
                          +{avail.pendingSeats} pending
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <SessionStatusLabel status={avail.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            saveSession({
                              ...session,
                              isClosed: !session.isClosed,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#22261c]/15 text-xs font-medium hover:bg-[#ede4d8]"
                        >
                          {session.isClosed ? 'Buka' : 'Tutup'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(session)}
                          className="p-1.5 rounded-lg border border-[#22261c]/15 hover:bg-[#ede4d8]"
                          aria-label="Edit session"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(session)}
                          className="p-1.5 rounded-lg border border-[#d94d86]/30 text-[#d94d86] hover:bg-[#f3a2c4]/25"
                          aria-label="Delete session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Session Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 sm:p-8 shadow-xl">
            <h3 className="font-serif text-2xl font-bold text-[#22261c]">
              {editingSession ? 'Edit Jadwal Sesi' : 'Tambah Jadwal Sesi Baru'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Workshop
                </label>
                <select
                  value={form.workshopId}
                  onChange={(e) => setForm((p) => ({ ...p, workshopId: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                >
                  {db.workshops.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Nama Sesi *
                </label>
                <input
                  type="text"
                  required
                  value={form.sessionName}
                  onChange={(e) => setForm((p) => ({ ...p, sessionName: e.target.value }))}
                  placeholder="Contoh: Weekend Morning Batch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Waktu
                  </label>
                  <input
                    type="text"
                    value={form.timeRange}
                    onChange={(e) => setForm((p) => ({ ...p, timeRange: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Durasi
                  </label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#22261c] mb-1">
                    Kuota Peserta
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.quota}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quota: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Lokasi Studio
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#22261c]/15 text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
                >
                  Simpan Sesi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Sesi Jadwal?"
        description={`Jadwal "${deleteTarget?.sessionName}" akan dihapus dari kalender publik.`}
        confirmLabel="Hapus Sesi"
        tone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSession(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
