import { Router } from 'express';
import { verifyToken } from "../middleware/verifyToken";
import { 
  getAdminStats, 
  getVerificationQueue, 
  getSellRequests, 
  updateSellRequestStatus ,
  rejectSellRequest,
  getAllUsers,
  toggleUserStatus, 
  updateUserRole,
  getUserActivity,
  getAllInventory,
  deleteInventoryCard,
  getAllBrands,
  createBrand,
  deleteBrand,
  getAllBuyOrders,
  getAdminBrandsWithRules,
  upsertBrandRule,
  getCardRequests,
  updateCardRequestStatus
} from '../controllers/admin.controller';

const router = Router();

router.get('/stats', getAdminStats);
router.get('/verification-queue', getVerificationQueue);
router.get('/sell-requests', getSellRequests);
router.patch('/sell-requests/:id/status', updateSellRequestStatus);
router.put('/sell-requests/:id/reject', rejectSellRequest);
router.get('/users', getAllUsers);
router.patch('/users/:userId/status', toggleUserStatus);
router.patch('/users/:userId/role', updateUserRole);
// New Route for User Activity Stats
router.get('/users/:userId/activity', getUserActivity);
router.get('/inventory', getAllInventory)
router.delete('/inventory/:id', deleteInventoryCard);
router.get('/brands', getAllBrands);
router.post('/brands/create', createBrand);
router.delete('/brands/:id', deleteBrand);
// Buy Orders Route
router.get('/buy-orders', getAllBuyOrders);
router.get('/brands-rules', getAdminBrandsWithRules);
router.put('/brands-rules/:brandId', upsertBrandRule);
router.get("/requests", verifyToken, getCardRequests);
router.patch("/requests/:id/status", verifyToken, updateCardRequestStatus);
export default router;