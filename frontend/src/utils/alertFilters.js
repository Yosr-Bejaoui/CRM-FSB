export function filterAlertsForUser(alerts = [], userRole = '') {
  const role = (userRole || '').toLowerCase();
  return alerts.filter((alert) => {
    if (!alert?.role) return true;
    return role === '' || role === alert.role.toLowerCase();
  });
}
