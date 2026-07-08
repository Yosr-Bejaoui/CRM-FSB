import { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_ALERTS, MOCK_STUDENTS, MOCK_ABSENCES, MOCK_DOCUMENTS } from '../data/mockData';

const NotificationsContext = createContext(null);

export const NotificationsProvider = ({ children }) => {
  const [alerts, setAlerts] = useState(MOCK_ALERTS);

  // Moteur d'alertes automatiques (se lance à l'init)
  useEffect(() => {
    const newAlerts = [];
    
    // Règle 1: Détection d'absences excessives
    MOCK_STUDENTS.forEach(student => {
      const absences = MOCK_ABSENCES[student.id] || [];
      const nonJustified = absences.filter(a => !a.justifie);
      
      if (nonJustified.length >= 3) {
        // Vérifie si une alerte existe déjà pour cet étudiant
        const exists = alerts.some(a => 
          a.message.includes(student.name) && a.title === 'Absences excessives'
        );
        
        if (!exists) {
          newAlerts.push({
            id: `auto-abs-${student.id}-${Date.now()}`,
            type: 'warning',
            title: 'Absences excessives',
            message: `${student.name} (${student.group}) a ${nonJustified.length} absences non justifiées. Veuillez vérifier son dossier.`,
            date: new Date().toISOString().split('T')[0],
            cible: 'Enseignant / Admin',
            lu: false
          });
        }
      }

      // Règle 1-bis: Alerte directe pour l'étudiant en cas d'absences répétées
      if (nonJustified.length >= 2) {
        const exists = alerts.some(a =>
          a.message.includes(student.name) && a.title === 'Absences à régulariser'
        );

        if (!exists) {
          newAlerts.push({
            id: `auto-student-abs-${student.id}-${Date.now()}`,
            type: 'warning',
            title: 'Absences à régulariser',
            message: `${student.name}, vous avez ${nonJustified.length} absence(s) non justifiée(s). Merci de déposer un justificatif.`,
            date: new Date().toISOString().split('T')[0],
            cible: 'Etudiant',
            lu: false
          });
        }
      }
      
      // Règle 2: Recalcul étudiant à risque basé sur moyenne
      const grade = parseFloat(student.grade);
      if (grade < 10) {
        const exists = alerts.some(a => 
          a.message.includes(student.name) && a.title === 'Étudiant à risque'
        );
        if (!exists) {
          newAlerts.push({
            id: `auto-risk-${student.id}-${Date.now()}`,
            type: 'danger',
            title: 'Étudiant à risque',
            message: `${student.name} (${student.group}) a une moyenne de ${grade}/20.`,
            date: new Date().toISOString().split('T')[0],
            cible: 'Enseignant / Admin',
            lu: false
          });
        }
      }

      // Règle 3: Rappel étudiant pour documents manquants
      const docs = MOCK_DOCUMENTS[student.id] || [];
      const missingDocs = docs.filter(d => d.statut === 'Non fourni');
      if (missingDocs.length > 0) {
        const exists = alerts.some(a =>
          a.message.includes(student.name) && a.title === 'Documents manquants'
        );
        if (!exists) {
          newAlerts.push({
            id: `auto-student-doc-${student.id}-${Date.now()}`,
            type: 'info',
            title: 'Documents manquants',
            message: `${student.name}, ${missingDocs.length} document(s) restent à déposer dans votre dossier administratif.`,
            date: new Date().toISOString().split('T')[0],
            cible: 'Etudiant',
            lu: false
          });
        }
      }
    });

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev]);
    }
  }, []);

  const markAsRead = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, lu: true } : a));
  };

  const markAllAsRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, lu: true })));
  };

  const deleteAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const unreadCount = alerts.filter(a => !a.lu).length;

  return (
    <NotificationsContext.Provider value={{ alerts, unreadCount, markAsRead, markAllAsRead, deleteAlert }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};
