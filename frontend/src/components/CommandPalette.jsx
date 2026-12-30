import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Moon,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../contexts/ThemeContext';
import { can, getNavForRole } from '../config/roles';
import { apiGet } from '../api/client';

const CommandPalette = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { role, token } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const canSearchStudents = can(role, 'students.list') || can(role, 'students.listGroups') || can(role, 'students.listDepartment');

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open || !canSearchStudents || !token || students.length > 0) return;
    let cancelled = false;
    setLoadingStudents(true);
    apiGet('/students')
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setStudents(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingStudents(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, canSearchStudents, token, students.length]);

  const navActions = useMemo(() => {
    const nav = getNavForRole(role);
    const items = [...nav.main, ...nav.secondary].filter((item) => can(role, item.permission));
    const extra = [
      { name: 'Mon compte', path: '/mon-compte' },
      { name: 'Paramètres', path: '/settings' },
      { name: 'Aide & support', path: '/help' },
    ];
    const seen = new Set();
    return [...items, ...extra]
      .filter((item) => {
        if (seen.has(item.path)) return false;
        seen.add(item.path);
        return true;
      })
      .map((item) => ({
        id: `nav-${item.path}`,
        group: 'Navigation',
        label: item.name,
        subtitle: item.path === '/' ? '/app' : `/app${item.path}`,
        icon: Compass,
        action: () => navigate(item.path === '/' ? '/app' : `/app${item.path}`),
      }));
  }, [role, navigate]);

  const utilityActions = useMemo(
    () => [
      {
        id: 'action-theme',
        group: 'Actions rapides',
        label: isDark ? 'Passer en mode clair' : 'Passer en mode sombre',
        subtitle: 'Apparence de l’interface',
        icon: isDark ? Sun : Moon,
        action: () => toggleTheme(),
      },
    ],
    [isDark, toggleTheme],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedNav = navActions.filter(
      (i) => !q || i.label.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q),
    );
    const matchedUtil = utilityActions.filter(
      (i) => !q || i.label.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q),
    );
    const matchedStudents = canSearchStudents
      ? students
          .filter((s) => {
            if (!q) return false;
            const hay = `${s.prenom || ''} ${s.nom || ''} ${s.CIN || ''} ${s.email || ''}`.toLowerCase();
            return hay.includes(q);
          })
          .slice(0, 6)
          .map((s) => ({
            id: `stu-${s._id || s.id || s.CIN}`,
            group: 'Étudiants',
            label: `${s.prenom || ''} ${s.nom || ''}`.trim() || s.CIN,
            subtitle: `CIN ${s.CIN || '—'}${s.groupeId?.nom ? ` · ${s.groupeId.nom}` : ''}`,
            icon: User,
            action: () => navigate(`/app/students/${s._id || s.id || s.CIN}`),
          }))
      : [];

    return [...matchedStudents, ...matchedNav, ...matchedUtil];
  }, [query, navActions, utilityActions, students, canSearchStudents, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0,
        );
      } else if (e.key === 'Enter' && filteredItems[activeIndex]) {
        e.preventDefault();
        filteredItems[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filteredItems, activeIndex, onClose]);

  if (!open) return null;

  const grouped = filteredItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  let runningIndex = -1;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Palette de commandes"
    >
      <div
        className="fsb-modal-in w-full max-w-xl overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#e2e6eb] px-4 py-3 dark:border-[#232830]">
          <Search size={16} className="shrink-0 text-[#7b8794]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              canSearchStudents
                ? 'Rechercher une page, un étudiant (nom, CIN) ou une action...'
                : 'Rechercher une page ou une action...'
            }
            className="w-full border-0 bg-transparent text-sm text-[#0f1419] placeholder:text-[#848e9a] focus:outline-none dark:text-[#f1f3f5]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#7b8794] transition-colors hover:bg-[#eff1f4] hover:text-[#0f1419] dark:hover:bg-[#1e232b] dark:hover:text-white"
            aria-label="Fermer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {loadingStudents ? 'Recherche d’étudiants...' : 'Aucun résultat pour cette recherche.'}
            </div>
          ) : (
            Object.entries(grouped).map(([group, items]) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 pb-1 pt-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {group}
                </p>
                {items.map((item) => {
                  runningIndex += 1;
                  const idx = runningIndex;
                  const active = idx === activeIndex;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#93c5fd]'
                          : 'text-[#3e4852] hover:bg-[#f6f7f8] dark:text-[#c5cbd3] dark:hover:bg-[#171b21]'
                      }`}
                    >
                      <Icon
                        size={15}
                        className={active ? 'text-[#1d4ed8] dark:text-[#60a5fa]' : 'text-[#7b8794]'}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">{item.label}</p>
                        <p className="truncate font-mono text-[11px] text-[#7b8794] dark:text-[#687382]">
                          {item.subtitle}
                        </p>
                      </div>
                      {active && <ArrowRight size={13} className="shrink-0 text-[#1d4ed8] dark:text-[#60a5fa]" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#e2e6eb] bg-[#f6f7f8] px-4 py-2 text-[11px] text-[#64707d] dark:border-[#232830] dark:bg-[#0f1216] dark:text-[#848e9a]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-[#e2e6eb] bg-[#ffffff] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#2a303a] dark:bg-[#171b21]">
                ↑↓
              </kbd>{' '}
              naviguer
            </span>
            <span>
              <kbd className="rounded border border-[#e2e6eb] bg-[#ffffff] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#2a303a] dark:bg-[#171b21]">
                ↵
              </kbd>{' '}
              ouvrir
            </span>
          </div>
          <span>
            <kbd className="rounded border border-[#e2e6eb] bg-[#ffffff] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#2a303a] dark:bg-[#171b21]">
              Esc
            </kbd>{' '}
            fermer
          </span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
