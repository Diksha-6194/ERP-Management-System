import { Router } from 'express';
import { getDashboardStats, getInsights, getActivities, getPredictions, getBusinessHealth, chatAssistant } from '../controllers/analytics.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/insights', getInsights);
router.get('/activities', getActivities);
router.get('/predictions', getPredictions);
router.get('/business-health', getBusinessHealth);
router.post('/chat', chatAssistant);

export default router;
