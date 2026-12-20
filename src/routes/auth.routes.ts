import { Router } from 'express';
import { registerUser, loginUser,getUserProfile ,submitKyc} from '../controllers/auth.controller';
import { verifyToken } from '../middleware/verifyToken';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', verifyToken, async (req: any, res) => {
  try {
    req.params.id = String(req.user?.id || '');
    return await getUserProfile(req, res);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load profile' });
  }
});
router.get('/profile/:id', getUserProfile);
router.post('/api/auth/submit-kyc', verifyToken, submitKyc); // Clean and direct route

export default router;