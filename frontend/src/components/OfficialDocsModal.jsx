import { useState } from 'react';
import { Download, FileText, Send, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useUI } from '../contexts/UIContext';
import { FSB_IDENTITY } from '../data/fsbPortalData';
import { downloadDocumentPdf } from '../utils/pdfDownload';

const OfficialDocsModal = ({ doc, user, onClose, onSubmitRequest }) => {
  const { lang, pick } = useLanguage();
  const { toast } = useUI();

  const defaultName = user ? `${user.prenom || ''} ${user.nom || ''}`.trim() : '';
  const [form, setForm] = useState({
    studentName: defaultName,
    cin: user?.CIN || '',
    group: user?.groupe || user?.groupeId?.nom || '',
    note: '',
  });

  if (!doc) return null;

  const handleDownloadPdf = () => {
    const lines = [
      `${FSB_IDENTITY.republic} - ${FSB_IDENTITY.university}`,
      `${FSB_IDENTITY.name} (${FSB_IDENTITY.shortName})`,
      FSB_IDENTITY.address,
      `Tel: ${FSB_IDENTITY.phones.join(' / ')} | Email: ${FSB_IDENTITY.email}`,
      '------------------------------------------------------------',
      `Document : ${doc.title} (${doc.code})`,
      `Date     : ${new Date().toLocaleDateString('fr-FR')}`,
      `Etudiant : ${form.studentName || '____________________________'}`,
      `CIN      : ${form.cin || '____________________________'}`,
      `Groupe   : ${form.group || '____________________________'}`,
      '------------------------------------------------------------',
      form.note ? `Motif / Observation : ${form.note}` : 'Motif / Observation : ____________________________________',
      '',
      'Signature de l etudiant : ___________________',
      'Cachet & Visa Scolarite : ___________________',
    ];
    downloadDocumentPdf({
      title: `${doc.title} (${doc.code})`,
      lines,
      filename: `fsb_${doc.code.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`,
    });
    toast(lang === 'ar' ? 'تم تحميل الاستمارة بصيغة PDF' : 'Formulaire PDF téléchargé');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.cin.trim()) {
      toast(
        lang === 'ar' ? 'الرجاء إدخال الاسم ورقم بطاقة التعريف' : 'Nom complet et CIN sont obligatoires',
        'error',
      );
      return;
    }
    onSubmitRequest?.({
      id: `req-${Date.now()}`,
      docId: doc.id,
      code: doc.code,
      title: doc.title,
      titleAr: doc.titleAr,
      studentName: form.studentName.trim(),
      cin: form.cin.trim(),
      group: form.group.trim() || '—',
      note: form.note.trim(),
      status: 'submitted',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    toast(lang === 'ar' ? 'تم إرسال مطلبك بنجاح' : 'Demande soumise à la scolarité');
    onClose();
  };

  const inputCls =
    'mt-1 w-full rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3 py-2 text-sm text-[#0f1419] placeholder:text-[#848e9a] focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/15 dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fsb-modal-in w-full max-w-lg rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
              <FileText size={17} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {pick(doc, 'title')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                {lang === 'ar' ? doc.title : doc.titleAr} ·{' '}
                <span className="font-mono">{doc.code}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1e232b] dark:hover:text-[#f1f3f5]"
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {pick(doc, 'description')}{' '}
          <span className="font-medium text-slate-800 dark:text-slate-200">
            ({lang === 'ar' ? `المدة التقديرية: ${doc.delay}` : `Délai indicatif : ${doc.delay}`})
          </span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'ar' ? 'الاسم واللقب' : 'Nom complet'} *
            </label>
            <input
              type="text"
              required
              value={form.studentName}
              onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
              placeholder={lang === 'ar' ? 'أميرة الطرابلسي' : 'Amira Trabelsi'}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'ar' ? 'رقم ب.ت.و (CIN)' : 'CIN'} *
              </label>
              <input
                type="text"
                required
                value={form.cin}
                onChange={(e) => setForm((p) => ({ ...p, cin: e.target.value }))}
                placeholder="12345678"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'ar' ? 'الفوج' : 'Groupe'}
              </label>
              <input
                type="text"
                value={form.group}
                onChange={(e) => setForm((p) => ({ ...p, group: e.target.value }))}
                placeholder="GL-31"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'ar' ? 'السبب / ملاحظة (اختياري)' : 'Motif / Observation (optionnel)'}
            </label>
            <textarea
              rows={2}
              value={form.note}
              onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
              placeholder={lang === 'ar' ? 'مثال: لملف المنحة أو النقل...' : 'Ex: Pour dossier de bourse, transport...'}
              className={inputCls}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3.5 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
            >
              <Download size={14} />
              {lang === 'ar' ? 'تحميل PDF مُعبّأ' : 'Télécharger PDF pré-rempli'}
            </button>
            {onSubmitRequest && (
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
              >
                <Send size={14} />
                {lang === 'ar' ? 'إرسال المطلب' : 'Soumettre la demande'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfficialDocsModal;
