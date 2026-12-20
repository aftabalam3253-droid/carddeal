import { Router } from 'express';
import db from '../config/db'; // Ya jahan par aapka db config file ho uska sahi path dein
import multer from 'multer';
import { verifyToken } from '../middleware/verifyToken';
import { 
  createGiftCard, 
  getPayoutProfile,
  getGiftCards, 
  buyGiftCard, 
  getMyPurchasedCards, 
  getMyListedCards ,
  getBrands,
  updatePayoutProfile,
  createCardRequest
} from '../controllers/card.controller';

const router = Router();
const upload = multer({
  dest: "uploads/",

  // Maximum image size: 5 MB
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },

  // Allow only JPG, PNG and WEBP
  fileFilter: (req, file, cb) => {

    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error("Only JPG, PNG and WEBP images are allowed.")
      );
    }
  }
});
router.get('/cards/brands', getBrands);
// Make sure 'upload.single('image')' is present here!
router.post(
  '/gift_cards/create',
  verifyToken,
  upload.single('image'),
  createGiftCard
);

router.post(
  '/cards',
  verifyToken,
  upload.single('image'),
  createGiftCard
);
router.get(
  "/cards/payout-profile",
  verifyToken,
  getPayoutProfile
);
router.post(
  '/cards/sell',
  verifyToken,
  upload.single('image'),
  createGiftCard
);
router.put("/cards/payout-profile", verifyToken, updatePayoutProfile); 
router.get("/cards/my-listings", verifyToken, getMyListedCards);
router.get('/cards', getGiftCards);
router.post('/cards/buy', buyGiftCard);
router.get('/cards/my-purchases/:userId', getMyPurchasedCards);
router.post("/cards/requests",verifyToken, createCardRequest);
//router.get('/cards/my-listings/:userId', getMyListedCards);
router.put('/admin/brands/update-commission', async (req, res) => {
  const { brandId, commissionRate } = req.body;

  try {
    await db.query(
      'UPDATE brands SET commission_rate = $1 WHERE id = $2',
      [commissionRate, brandId]
    );

    return res.status(200).json({ 
      success: true, 
      message: 'Brand commission updated successfully' 
    });
  } catch (error) {
    console.error('Error updating commission:', error);
    return res.status(500).json({ message: 'Server error updating commission' });
  }
});

export default router;