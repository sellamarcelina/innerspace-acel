import React, { useState } from 'react';
import { Edit2, Plus, RotateCcw, Save, Star, Trash2, Upload } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { StudioImage } from '../../components/StudioImage';
import { useStudio } from '../../context/StudioContext';
import { STUDIO_IMAGES } from '../../data/seedData';
import {
  FaqItem,
  GalleryCategory,
  GalleryItem,
  Testimonial,
} from '../../types/workshop';

export const AdminGalleryManagement: React.FC = () => {
  const { db, saveGalleryItem, deleteGalleryItem, pushToast } = useStudio();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  const [form, setForm] = useState({
    title: '',
    category: 'Creations' as GalleryCategory,
    imageUrl: STUDIO_IMAGES.lotus,
    caption: '',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      category: 'Creations',
      imageUrl: STUDIO_IMAGES.lotus,
      caption: '',
    });
    setModalOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      caption: item.caption,
    });
    setModalOpen(true);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      pushToast('error', 'Judul Foto Wajib Diisi');
      return;
    }
    saveGalleryItem({
      id: editing?.id,
      ...form,
      title: form.title.trim(),
      caption: form.caption.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Gallery Management
          </h2>
          <p className="text-sm text-[#59604d]">
            Unggah, edit, dan kelola dokumentasi foto workshop yang tampil di halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Foto</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {db.gallery.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-[#22261c]/10 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-4/3 bg-[#ede4d8]">
                <StudioImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full"
                  fallbackTitle={item.title}
                />
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-[#5e8a17]">{item.category}</p>
                <h3 className="font-serif text-lg font-bold text-[#22261c] mt-0.5">
                  {item.title}
                </h3>
                <p className="text-xs text-[#59604d] mt-1">{item.caption}</p>
              </div>
            </div>
            <div className="px-4 py-3 border-t border-[#22261c]/10 flex justify-end gap-2 bg-[#f6f0e8]/50">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#22261c]/15 text-xs font-semibold hover:bg-white"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="p-1.5 rounded-lg border border-[#d94d86]/30 text-[#d94d86] hover:bg-[#f3a2c4]/25"
                aria-label="Delete photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 sm:p-8 shadow-xl">
            <h3 className="font-serif text-2xl font-bold text-[#22261c]">
              {editing ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Judul Foto *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Kategori
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value as GalleryCategory }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                >
                  <option value="Process">Process</option>
                  <option value="Creations">Creations</option>
                  <option value="Atmosphere">Atmosphere</option>
                  <option value="Behind the Scenes">Behind the Scenes</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                  Pilih atau Upload Foto
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    className="w-20 h-14 rounded-xl object-cover border border-[#22261c]/15"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#22261c]/15 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#5e8a17]" />
                    <span>Upload Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-1">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={form.caption}
                  onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#22261c]/15 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Foto?"
        description={`Foto "${deleteTarget?.title}" akan dihapus dari galeri publik.`}
        confirmLabel="Hapus"
        tone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteGalleryItem(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

export const AdminTestimonialsManagement: React.FC = () => {
  const { db, saveTestimonial, deleteTestimonial, pushToast } = useStudio();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({
    name: '',
    role: '',
    workshopTitle: db.workshops[0]?.title || 'Lotus Cheesecake Workshop',
    quote: '',
    rating: 5,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      role: '',
      workshopTitle: db.workshops[0]?.title || 'Lotus Cheesecake Workshop',
      quote: '',
      rating: 5,
    });
    setModalOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({
      name: t.name,
      role: t.role,
      workshopTitle: t.workshopTitle,
      quote: t.quote,
      rating: t.rating,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) {
      pushToast('error', 'Nama dan Kutipan Wajib Diisi');
      return;
    }
    saveTestimonial({
      id: editing?.id,
      ...form,
      name: form.name.trim(),
      quote: form.quote.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">Testimonials</h2>
          <p className="text-sm text-[#59604d]">
            Kelola ulasan dan pengalaman peserta workshop.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Testimonial</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {db.testimonials.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl bg-white border border-[#22261c]/10 p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[#d94d86]">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg border border-[#22261c]/15 hover:bg-[#ede4d8]"
                    aria-label="Edit testimonial"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(t.id)}
                    className="p-1.5 rounded-lg border border-[#d94d86]/30 text-[#d94d86] hover:bg-[#f3a2c4]/25"
                    aria-label="Delete testimonial"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#22261c] leading-relaxed">“{t.quote}”</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#22261c]/10">
              <p className="font-semibold text-sm text-[#22261c]">{t.name}</p>
              <p className="text-xs text-[#59604d]">
                {t.role} · {t.workshopTitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 shadow-xl">
            <h3 className="font-serif text-2xl font-bold text-[#22261c]">
              {editing ? 'Edit Testimonial' : 'Tambah Testimonial'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Profesi / Kota</label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kelas</label>
                  <input
                    type="text"
                    value={form.workshopTitle}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, workshopTitle: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, rating: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                  >
                    <option value={5}>5 Bintang</option>
                    <option value={4}>4 Bintang</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Testimoni *</label>
                <textarea
                  rows={3}
                  required
                  value={form.quote}
                  onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#22261c]/15 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminFaqManagement: React.FC = () => {
  const { db, saveFaq, deleteFaq, pushToast } = useStudio();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [form, setForm] = useState({
    question: '',
    answer: '',
    category: 'Workshop',
    order: db.faqs.length + 1,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      question: '',
      answer: '',
      category: 'Workshop',
      order: db.faqs.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (faq: FaqItem) => {
    setEditing(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      order: faq.order,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      pushToast('error', 'Pertanyaan dan Jawaban Wajib Diisi');
      return;
    }
    saveFaq({
      id: editing?.id,
      ...form,
      question: form.question.trim(),
      answer: form.answer.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">FAQ Management</h2>
          <p className="text-sm text-[#59604d]">
            Tambah dan perbarui daftar pertanyaan yang tampil di halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah FAQ</span>
        </button>
      </div>

      <div className="space-y-3">
        {db.faqs.map((faq) => (
          <div
            key={faq.id}
            className="rounded-2xl bg-white border border-[#22261c]/10 p-5 flex items-start justify-between gap-4"
          >
            <div>
              <span className="text-xs font-semibold text-[#5e8a17]">{faq.category}</span>
              <h3 className="font-semibold text-[#22261c] mt-0.5">{faq.question}</h3>
              <p className="text-sm text-[#59604d] mt-1.5 leading-relaxed">{faq.answer}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(faq)}
                className="p-1.5 rounded-lg border border-[#22261c]/15 hover:bg-[#ede4d8]"
                aria-label="Edit FAQ"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteFaq(faq.id)}
                className="p-1.5 rounded-lg border border-[#d94d86]/30 text-[#d94d86] hover:bg-[#f3a2c4]/25"
                aria-label="Delete FAQ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 shadow-xl">
            <h3 className="font-serif text-2xl font-bold text-[#22261c]">
              {editing ? 'Edit FAQ' : 'Tambah FAQ'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Kategori</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Pertanyaan *</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jawaban *</label>
                <textarea
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) => setForm((p) => ({ ...p, answer: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#22261c]/15 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
                >
                  Simpan FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminWebsiteSettings: React.FC = () => {
  const { db, updateSettings, resetDemoData } = useStudio();
  const [form, setForm] = useState(db.settings);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Website & Payment Settings
          </h2>
          <p className="text-sm text-[#59604d]">
            Atur informasi rekening pembayaran manual dan kontak studio yang tampil di seluruh website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#d94d86]/40 text-[#b93a6e] hover:bg-[#f3a2c4]/25 text-xs font-semibold"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl bg-white border border-[#22261c]/10 p-6 space-y-4">
          <h3 className="font-serif text-xl font-bold text-[#22261c]">
            Informasi Rekening Pembayaran Manual
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Bank</label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nomor Rekening</label>
              <input
                type="text"
                value={form.accountNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, accountNumber: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Pemilik Rekening</label>
              <input
                type="text"
                value={form.accountHolder}
                onChange={(e) =>
                  setForm((p) => ({ ...p, accountHolder: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Instruksi Pembayaran
            </label>
            <textarea
              rows={2}
              value={form.paymentInstructions}
              onChange={(e) =>
                setForm((p) => ({ ...p, paymentInstructions: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#22261c]/10 p-6 space-y-4">
          <h3 className="font-serif text-xl font-bold text-[#22261c]">
            Kontak & Lokasi Studio
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram</label>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Alamat Studio</label>
              <input
                type="text"
                value={form.studioAddress}
                onChange={(e) =>
                  setForm((p) => ({ ...p, studioAddress: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jam Operasional</label>
              <input
                type="text"
                value={form.studioHours}
                onChange={(e) =>
                  setForm((p) => ({ ...p, studioHours: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan Pengaturan</span>
        </button>
      </form>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset Data Demo?"
        description="Seluruh perubahan workshop, booking, dan pembayaran di localStorage akan dikembalikan ke data awal INNERSPACE."
        confirmLabel="Ya, Reset Data"
        tone="danger"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setResetModalOpen(false);
        }}
      />
    </div>
  );
};
