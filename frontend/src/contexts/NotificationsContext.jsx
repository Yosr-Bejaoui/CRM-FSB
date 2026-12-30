import { createContext, useContext, useState, useEffect } from 'react';
import { apiGet, apiPost } from '../api/client';
import { useAuth } from '../hooks/useAuth';

const NotificationsContext = createContext(null);

export const NotificationsProvider = ({ children }) => {
  const { user, token } = useAuth();
  const userId = user?._id || user?.id;
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (!userId || !token) {
      setAlerts([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const data = await apiGet(`/dashboard-config/alerts?userId=${userId}`);
        if (cancelled || !Array.isArray(data)) return;
        setAlerts(data.map(a => ({
          id: a._id,
          title: a.titre,
          message: a.contenu,
          type: a.type === 'alerte' ? 'danger' : 'info',
          date: new Date(a.createdAt).toISOString().split('T')[0],
          cible: 'Tous',
          lu: a.read,
        })));
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load notifications:', err);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [userId, token]);

  const markAsRead = async (id) => {
    try {
      await apiPost(`/dashboard-config/alerts/${id}/read`, { userId });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, lu: true } : a));
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiPost('/dashboard-config/alerts/read-all', { userId });
      setAlerts(prev => prev.map(a => ({ ...a, lu: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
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
