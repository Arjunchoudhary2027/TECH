import { Router } from 'express';
import { getPublicKey, subscribe, unsubscribe, sendTest } from '../controllers/pushController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { subscriptionSchema } from '../utils/schemas.js';

const router = Router();
router.get('/public-key', getPublicKey);
router.post('/subscribe', protect, validate(subscriptionSchema), subscribe);
router.delete('/subscribe', protect, unsubscribe);
router.post('/test', protect, sendTest);

export default router;
