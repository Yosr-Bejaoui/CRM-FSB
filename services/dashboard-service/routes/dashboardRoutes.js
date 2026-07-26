import { Router } from 'express';
import { getDashboardConfig, saveDashboardConfig } from '../controllers/dashboardController.js';
import { getStats, getAlerts, markAlertAsRead, markAllAlertsAsRead, getStudentProfile } from '../controllers/statsController.js';
import { getPreferences, savePreferences } from '../controllers/preferencesController.js';

const router = Router();

router.get('/stats', getStats);
router.get('/alerts', getAlerts);
router.post('/alerts/:id/read', markAlertAsRead);
router.post('/alerts/read-all', markAllAlertsAsRead);
router.get('/student-profile/:studentId', getStudentProfile);
router.get('/preferences/:userId', getPreferences);
router.put('/preferences/:userId', savePreferences);
router.get('/:userId', getDashboardConfig);
router.post('/', saveDashboardConfig);

export default router;
