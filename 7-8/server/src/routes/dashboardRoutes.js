import { Router } from 'express';
import { getDashboardData, getReportsData } from '../controllers/dashboardController.js';

const router = Router();

router.get('/stats', getDashboardData);
router.get('/reports', getReportsData);

export default router;
