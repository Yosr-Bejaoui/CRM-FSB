import { useState, useEffect } from 'react';
import {
  FileText, CheckCircle, ArrowLeft, Star, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../api/client';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';

const CATEGORIES = {
  recrutement: 'Recrutement',
  evaluation_etudiant: 'Évaluation étudiant',
  evaluation_enseignant: 'Évaluation enseignant',
  enquete: 'Enquête',
  autre: 'Autre',
};

const FormResponse = () => {
  const { user } = useAuth();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedForm, setSelectedForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/forms?statut=publie');
      setForms(Array.isArray(data) ? data : []);
    } catch {
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  const alreadyResponded = (form) => {
    if (!form.responses || !user) return false;
    const uid = user?._id || user?.id || user?.email;
    return form.responses.some(
      (r) => r.respondentId === uid || r.respondentEmail === user?.email
    );
  };

  const selectForm = (form) => {
    setSelectedForm(form);
    setAnswers({});
    setSubmitted(false);
    setError('');
  };

  const updateAnswer = (fieldLabel, value) => {
    setAnswers((prev) => ({ ...prev, [fieldLabel]: value }));
  };

  const validate = () => {
    if (!selectedForm) return false;
    for (const field of selectedForm.fields) {
      if (field.required) {
        const val = answers[field.label];
        if (val === undefined || val === '' || (Array.isArray(val) && val.length === 0)) {
          setError(`Le champ "${field.label}" est obligatoire.`);
          return false;
        }
      }
    }
    return true;
  };

  const submitResponse = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setError('');
    try {
      await apiPost(`/forms/${selectedForm._id}/responses`, {
        respondentId: user?._id || user?.id || user?.email || 'anonymous',
        respondentEmail: user?.email || '',
        answers,
      });
      setSubmitted(true);
      setForms((prev) =>
        prev.map((f) =>
          f._id === selectedForm._id
            ? { ...f, responses: [...(f.responses || []), { respondentId: user?._id || user?.email, answers }] }
            : f
        )
      );
    } catch (e) {
      setError(e?.message || 'Erreur lors de la soumission.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFieldInput = (field) => {
    const value = answers[field.label];

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            placeholder={field.placeholder || ''}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            rows={3}
            placeholder={field.placeholder || ''}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            placeholder={field.placeholder || ''}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );

      case 'date':
        return (
          <input
            type="date"
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );

      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">Sélectionnez...</option>
            {(field.options || []).map((opt, i) => (
              <option key={i} value={opt}>{opt}</option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {(field.options || []).map((opt, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name={`field-${field.label}`}
                  checked={value === opt}
                  onChange={() => updateAnswer(field.label, opt)}
                  className="h-4 w-4 text-blue-600"
                />
                <span className="text-sm text-slate-700">{opt}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            {(field.options || []).map((opt, i) => {
              const checked = Array.isArray(value) ? value.includes(opt) : false;
              return (
                <label key={i} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const current = Array.isArray(value) ? [...value] : [];
                      if (e.target.checked) {
                        current.push(opt);
                      } else {
                        const idx = current.indexOf(opt);
                        if (idx > -1) current.splice(idx, 1);
                      }
                      updateAnswer(field.label, current);
                    }}
                    className="h-4 w-4 rounded text-blue-600"
                  />
                  <span className="text-sm text-slate-700">{opt}</span>
                </label>
              );
            })}
          </div>
        );

      case 'multiselect':
        return (
          <div className="space-y-2">
            {(field.options || []).map((opt, i) => {
              const checked = Array.isArray(value) ? value.includes(opt) : false;
              return (
                <label key={i} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const current = Array.isArray(value) ? [...value] : [];
                      if (e.target.checked) {
                        current.push(opt);
                      } else {
                        const idx = current.indexOf(opt);
                        if (idx > -1) current.splice(idx, 1);
                      }
                      updateAnswer(field.label, current);
                    }}
                    className="h-4 w-4 rounded text-blue-600"
                  />
                  <span className="text-sm text-slate-700">{opt}</span>
                </label>
              );
            })}
          </div>
        );

      case 'rating':
        return (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateAnswer(field.label, n)}
                className="p-0.5 transition-colors"
              >
                <Star
                  size={24}
                  className={Number(value) >= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                />
              </button>
            ))}
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => updateAnswer(field.label, e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );
    }
  };

  if (selectedForm) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={selectedForm.titre}
          description={selectedForm.description || 'Remplissez ce formulaire'}
          actions={
            <button
              onClick={() => { setSelectedForm(null); setSubmitted(false); setError(''); }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              Retour
            </button>
          }
        />

        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center shadow-sm">
            <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
            <h3 className="mb-2 text-lg font-semibold text-emerald-800">Réponse enregistrée !</h3>
            <p className="text-sm text-emerald-600">Merci pour votre participation.</p>
            <button
              onClick={() => { setSelectedForm(null); setSubmitted(false); }}
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Retour à la liste
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">{CATEGORIES[selectedForm.categorie] || selectedForm.categorie}</Badge>
              <Badge variant="success">Publié</Badge>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="space-y-5">
              {selectedForm.fields.map((field, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <label className="block space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {idx + 1}. {field.label}
                      </span>
                      {field.required && <span className="text-rose-400">*</span>}
                    </div>
                    {field.placeholder && field.type !== 'select' && (
                      <p className="text-xs text-slate-400">{field.placeholder}</p>
                    )}
                    {renderFieldInput(field)}
                  </label>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={submitResponse}
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
              >
                <CheckCircle size={16} />
                {submitting ? 'Envoi...' : 'Soumettre'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Formulaires"
        description="Consultez et remplissez les formulaires publiés"
      />

      {loading ? (
        <div className="text-sm text-slate-500">Chargement...</div>
      ) : forms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <FileText size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun formulaire disponible</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => {
            const responded = alreadyResponded(form);
            return (
              <div
                key={form._id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">{form.titre}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {form.fields?.length || 0} champ(s)
                    </p>
                  </div>
                  <Badge variant={responded ? 'neutral' : 'success'}>
                    {responded ? 'Répondu' : 'En attente'}
                  </Badge>
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <Badge variant="brand">{CATEGORIES[form.categorie] || form.categorie}</Badge>
                </div>
                {form.description && (
                  <p className="mb-3 text-xs text-slate-500 line-clamp-2">{form.description}</p>
                )}
                <button
                  onClick={() => selectForm(form)}
                  disabled={responded}
                  className="w-full rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {responded ? 'Déjà répondu' : 'Remplir'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FormResponse;
