import { useState, useEffect, useMemo } from 'react';
import { apiGet, apiPost } from '../api/client';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import {
  Search, Filter, Eye, Brain, Play, RefreshCw, CheckCircle2, XCircle,
  AlertTriangle, Download, Award, TrendingUp, FileText, Users, Star,
  ArrowUpDown,
} from 'lucide-react';
import { downloadCSV } from '../utils/downloadCSV';

const docTypeBadge = {
  CIN: 'brand',
  diplome: 'success',
  releve: 'warning',
  lettre: 'neutral',
};

const decisionVariant = {
  ACCEPTE: 'success',
  EN_ETUDE: 'warning',
  REFUSE: 'danger',
};

function scoreColor(score) {
  if (score >= 70) return 'text-emerald-600';
  if (score >= 40) return 'text-amber-600';
  return 'text-rose-600';
}

function scoreBarBg(score) {
  if (score >= 70) return 'bg-emerald-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-rose-500';
}

const CandidatesManagement = () => {
  const [candidats, setCandidats] = useState([]);
  const [postes, setPostes] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [resultats, setResultats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('candidats');
  const [search, setSearch] = useState('');
  const [selectedCandidat, setSelectedCandidat] = useState(null);
  const [selectedPosteForAI, setSelectedPosteForAI] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [relaunching, setRelaunching] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [c, p, ca] = await Promise.all([
          apiGet('/candidats'),
          apiGet('/postes'),
          apiGet('/candidatures'),
        ]);
        setCandidats(Array.isArray(c) ? c : []);
        setPostes(Array.isArray(p) ? p : []);
        setCandidatures(Array.isArray(ca) ? ca : []);

        const r = {};
        await Promise.all(
          (Array.isArray(p) ? p : []).map(async (poste) => {
            try {
              const res = await apiGet(`/postes/${poste._id}/resultats`);
              if (res) r[poste._id] = res;
            } catch {
              /* no results yet */
            }
          })
        );
        setResultats(r);
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredCandidats = useMemo(() => {
    const q = search.toLowerCase();
    return candidats.filter(
      (c) =>
        `${c.nom} ${c.prenom}`.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.CIN || '').toLowerCase().includes(q)
    );
  }, [candidats, search]);

  const stats = useMemo(
    () => ({
      total: candidats.length,
      withDocs: candidats.filter((c) => c.documents?.length > 0).length,
      totalPostes: postes.length,
    }),
    [candidats, postes]
  );

  const handleLaunchAI = async () => {
    if (!selectedPosteForAI) return;
    setAiLoading(true);
    setAiError(null);
    setAiResults(null);
    try {
      const res = await apiPost(`/postes/${selectedPosteForAI}/cloturer`, {}, 'POST');
      setAiResults(res);

      const r = { ...resultats };
      try {
        const updated = await apiGet(`/postes/${selectedPosteForAI}/resultats`);
        if (updated) r[selectedPosteForAI] = updated;
      } catch {
        /* ignore */
      }
      setResultats(r);
    } catch (err) {
      setAiError(err.message || 'Erreur lors de la qualification IA');
    } finally {
      setAiLoading(false);
    }
  };

  const handleRelaunch = async (posteId) => {
    setRelaunching(posteId);
    try {
      await apiPost(`/postes/${posteId}/cloturer`, {}, 'POST');
      const updated = await apiGet(`/postes/${posteId}/resultats`);
      setResultats((prev) => ({ ...prev, [posteId]: updated }));
    } catch (err) {
      console.error(err);
    } finally {
      setRelaunching(null);
    }
  };

  const handleExport = () => {
    if (activeTab === 'candidats') {
      const headers = ['Nom', 'Prénom', 'Email', 'CIN', 'Documents', 'Date d\'inscription'];
      const rows = filteredCandidats.map(c => [
        c.nom, c.prenom, c.email || '', c.CIN || '',
        c.documents?.length || 0,
        c.createdAt ? new Date(c.createdAt).toLocaleDateString('fr-FR') : '',
      ]);
      downloadCSV(headers, rows, `candidats_${new Date().toISOString().slice(0, 10)}.csv`);
    } else {
      const headers = ['Poste', 'Grade', 'Rang', 'Candidat', 'Score', 'Décision', 'Points forts', 'Points faibles'];
      const rows = [];
      postesWithResults.forEach(poste => {
        const res = resultats[poste._id];
        const list = Array.isArray(res?.candidats || res?.evaluations || res) ? (res?.candidats || res?.evaluations || res) : [];
        list.sort((a, b) => (b.score || 0) - (a.score || 0)).forEach((ev, idx) => {
          const name = ev.candidat ? `${ev.candidat.prenom || ''} ${ev.candidat.nom || ''}`.trim() : ev.nom ? `${ev.prenom || ''} ${ev.nom || ''}`.trim() : 'Candidat';
          rows.push([
            poste.titre, poste.grade, idx + 1, name,
            ev.score ?? '', ev.decision || 'EN_ETUDE',
            (ev.pointsForts || ev.forces || ev.strengths || []).join('; '),
            (ev.pointsFaibles || ev.weaknesses || []).join('; '),
          ]);
        });
      });
      downloadCSV(headers, rows, `evaluations_ia_${new Date().toISOString().slice(0, 10)}.csv`);
    }
  };

  const postesWithResults = useMemo(
    () => postes.filter((p) => resultats[p._id]),
    [postes, resultats]
  );

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <span className="text-sm text-slate-500">Chargement des données…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-6rem)]">
      <PageHeader
        title="Gestion des Candidats"
        description="Consultez les candidats et lancez la qualification automatique par IA"
        actions={
          <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <Download size={16} />
            Exporter
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('candidats')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'candidats'
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users size={16} />
          Candidats
        </button>
        <button
          onClick={() => setActiveTab('evaluations')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'evaluations'
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Brain size={16} />
          Évaluations IA
        </button>
      </div>

      {/* ======================== CANDIDATS TAB ======================== */}
      {activeTab === 'candidats' && (
        <div className="flex-1 flex overflow-hidden">
          {/* Main content */}
          <div
            className={`flex flex-col flex-1 rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden transition-all ${
              selectedCandidat ? 'mr-6 lg:w-2/3 max-w-[66%]' : 'w-full'
            }`}
          >
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 border-b border-slate-100 p-4">
              {[
                { label: 'Total candidats', value: stats.total, icon: Users, iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
                { label: 'Avec documents', value: stats.withDocs, icon: FileText, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
                { label: 'Total postes', value: stats.totalPostes, icon: Award, iconBg: 'bg-violet-50', iconColor: 'text-violet-600' },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className={`rounded-lg p-2 ${s.iconBg}`}>
                    <s.icon size={18} className={s.iconColor} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">{s.label}</p>
                    <p className="text-lg font-semibold text-slate-900">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Search bar */}
            <div className="flex items-center gap-3 border-b border-slate-100 p-4">
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher par nom, email, CIN…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50/90 backdrop-blur-sm shadow-sm z-10">
                  <tr className="border-b border-slate-100">
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Candidat</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Email</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">CIN</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Documents</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Inscription</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCandidats.map((c) => (
                    <tr
                      key={c._id}
                      className={`group hover:bg-blue-50/30 cursor-pointer transition-colors ${
                        selectedCandidat?._id === c._id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => setSelectedCandidat(c)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={`${c.prenom} ${c.nom}`} size="sm" />
                          <span className="font-medium text-slate-900">
                            {c.prenom} {c.nom}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{c.email || '—'}</td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{c.CIN || '—'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          <FileText size={12} />
                          {c.documents?.length || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString('fr-FR') : '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCandidat(c);
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCandidats.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                        Aucun candidat trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ======================== DETAIL SIDEBAR ======================== */}
          {selectedCandidat && (
            <div className="w-1/3 flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-lg overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
                <h3 className="font-semibold text-slate-800">Détails du candidat</h3>
                <button
                  onClick={() => setSelectedCandidat(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"
                >
                  <XCircle size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Profile */}
                <div className="flex items-center gap-4">
                  <Avatar name={`${selectedCandidat.prenom} ${selectedCandidat.nom}`} size="lg" />
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">
                      {selectedCandidat.prenom} {selectedCandidat.nom}
                    </h4>
                    <p className="text-sm text-slate-500">{selectedCandidat.email}</p>
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Téléphone</p>
                    <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidat.telephone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">CIN</p>
                    <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidat.CIN || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Statut</p>
                    <Badge variant={selectedCandidat.statut === 'actif' ? 'success' : 'neutral'}>
                      {selectedCandidat.statut || '—'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Inscription</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedCandidat.createdAt
                        ? new Date(selectedCandidat.createdAt).toLocaleDateString('fr-FR')
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 mb-3">
                    Documents ({selectedCandidat.documents?.length || 0})
                  </h4>
                  {selectedCandidat.documents?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedCandidat.documents.map((doc, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <FileText size={14} className="text-blue-600" />
                            <span className="text-sm font-medium text-slate-700">
                              {doc.nom || doc.type || `Document ${i + 1}`}
                            </span>
                          </div>
                          <Badge variant={docTypeBadge[doc.type] || 'neutral'}>
                            {doc.type || 'fichier'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Aucun document joint.</p>
                  )}
                </div>

                {/* AI qualification */}
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-2">
                    <Brain size={16} />
                    Qualification automatique IA
                  </h4>
                  <div className="space-y-3">
                    <select
                      value={selectedPosteForAI}
                      onChange={(e) => setSelectedPosteForAI(e.target.value)}
                      className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Sélectionner un poste…</option>
                      {postes
                        .filter((p) => p.statut !== false)
                        .map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.titre} — {p.grade}
                          </option>
                        ))}
                    </select>

                    <button
                      onClick={handleLaunchAI}
                      disabled={!selectedPosteForAI || aiLoading}
                      className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                        !selectedPosteForAI || aiLoading
                          ? 'cursor-not-allowed bg-slate-300'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {aiLoading ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Qualification en cours…
                        </>
                      ) : (
                        <>
                          <Play size={16} />
                          Lancer la qualification IA
                        </>
                      )}
                    </button>
                  </div>

                  {/* AI results inline */}
                  {aiError && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
                      <AlertTriangle size={14} className="shrink-0" />
                      {aiError}
                    </div>
                  )}

                  {aiResults && !aiError && (
                    <div className="mt-3 rounded-lg bg-white p-3 border border-emerald-100">
                      <div className="flex items-center gap-2 text-emerald-700 text-sm font-medium">
                        <CheckCircle2 size={16} />
                        Qualification terminée avec succès
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Les résultats sont disponibles dans l'onglet « Évaluations IA ».
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================== EVALUATIONS IA TAB ======================== */}
      {activeTab === 'evaluations' && (
        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Global AI actions bar */}
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Brain size={18} className="text-blue-600" />
              Lancer une nouvelle qualification IA
            </div>
            <select
              value={selectedPosteForAI}
              onChange={(e) => setSelectedPosteForAI(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Sélectionner un poste…</option>
              {postes.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.titre} — {p.grade}
                </option>
              ))}
            </select>
            <button
              onClick={handleLaunchAI}
              disabled={!selectedPosteForAI || aiLoading}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                !selectedPosteForAI || aiLoading
                  ? 'cursor-not-allowed bg-slate-300'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {aiLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Qualification en cours…
                </>
              ) : (
                <>
                  <Play size={16} />
                  Lancer
                </>
              )}
            </button>

            {aiError && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertTriangle size={14} />
                {aiError}
              </div>
            )}
          </div>

          {postesWithResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Brain size={48} className="mb-4 text-slate-300" />
              <h3 className="text-lg font-semibold text-slate-700">Aucune évaluation IA</h3>
              <p className="mt-1 text-sm text-slate-500">
                Lancez une qualification IA pour voir les résultats ici.
              </p>
            </div>
          ) : (
            postesWithResults.map((poste) => {
              const res = resultats[poste._id];
              const candidats = res?.candidats || res?.evaluations || res || [];
              const list = Array.isArray(candidats) ? candidats : [];

              return (
                <div
                  key={poste._id}
                  className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden"
                >
                  {/* Poste header */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-violet-50 p-2">
                        <Award size={18} className="text-violet-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{poste.titre}</h3>
                        <p className="text-xs text-slate-500">{poste.grade}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRelaunch(poste._id)}
                      disabled={relaunching === poste._id}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
                    >
                      {relaunching === poste._id ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
                      ) : (
                        <RefreshCw size={14} />
                      )}
                      Relancer l'qualification
                    </button>
                  </div>

                  {/* Ranked candidats */}
                  {list.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-500">
                      Aucun candidat évalué pour ce poste.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/80">
                          <tr className="border-b border-slate-100">
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 w-12">
                              <ArrowUpDown size={14} />
                            </th>
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Candidat
                            </th>
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Score
                            </th>
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Décision
                            </th>
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Points forts
                            </th>
                            <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Points faibles
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {list
                            .slice()
                            .sort((a, b) => (b.score || 0) - (a.score || 0))
                            .map((ev, idx) => (
                              <tr key={ev._id || idx} className="hover:bg-slate-50/50">
                                <td className="px-6 py-4">
                                  <span
                                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                      idx === 0
                                        ? 'bg-amber-100 text-amber-700'
                                        : idx === 1
                                        ? 'bg-slate-100 text-slate-600'
                                        : idx === 2
                                        ? 'bg-orange-50 text-orange-600'
                                        : 'bg-slate-50 text-slate-500'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <Avatar
                                      name={
                                        ev.candidat
                                          ? `${ev.candidat.prenom || ''} ${ev.candidat.nom || ''}`.trim()
                                          : ev.nom
                                          ? `${ev.prenom || ''} ${ev.nom || ''}`.trim()
                                          : 'Candidat'
                                      }
                                      size="sm"
                                    />
                                    <span className="font-medium text-slate-900">
                                      {ev.candidat
                                        ? `${ev.candidat.prenom || ''} ${ev.candidat.nom || ''}`.trim()
                                        : ev.nom
                                        ? `${ev.prenom || ''} ${ev.nom || ''}`.trim()
                                        : 'Candidat'}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-2 w-24 rounded-full bg-slate-100 overflow-hidden">
                                      <div
                                        className={`h-full rounded-full ${scoreBarBg(ev.score || 0)} transition-all`}
                                        style={{ width: `${Math.min(ev.score || 0, 100)}%` }}
                                      />
                                    </div>
                                    <span className={`text-sm font-bold ${scoreColor(ev.score || 0)}`}>
                                      {ev.score ?? '—'}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <Badge variant={decisionVariant[ev.decision] || 'neutral'}>
                                    {ev.decision || 'EN_ETUDE'}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-wrap gap-1 max-w-xs">
                                    {(ev.pointsForts || ev.forces || ev.strengths || []).slice(0, 3).map((s, i) => (
                                      <span
                                        key={i}
                                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700"
                                      >
                                        <CheckCircle2 size={10} />
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-wrap gap-1 max-w-xs">
                                    {(ev.pointsFaibles || ev.weaknesses || []).slice(0, 3).map((s, i) => (
                                      <span
                                        key={i}
                                        className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-700"
                                      >
                                        <XCircle size={10} />
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default CandidatesManagement;
