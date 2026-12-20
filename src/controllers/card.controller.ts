import { Request, Response ,NextFunction } from 'express';
import { decrypt, encrypt } from '../utils/crypto'; // Import encrypt function
import jwt from "jsonwebtoken";
import pool from '../config/db';
import { notifyAdminTelegram } from '../utils/notifyAdmin';
const getOptionalUserFromHeader = (req: Request) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const secret = process.env.JWT_SECRET || "your-secret-key";
    return jwt.verify(token, secret) as { id?: number; userId?: number };
  } catch {
    return null;
  }
};
// Gift Card Create Controller

export const createGiftCard = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  let client;
  let transactionStarted = false;

  try {

    // --------------------------------
    // STEP 1: Logged-in User ID
    // --------------------------------

    const userId = Number(req.user?.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        success: false,
        message: "Please login first.",
      });
      return;
    }

    console.log("Logged in User ID:", userId);


    // --------------------------------
    // STEP 2: Get Form Data
    // --------------------------------

    const {
      brand,
      balance,
      cardNumber,
      pin,
      expiryDate,
      payoutMethod,
      whatsapp,
      upiId,
      accountHolderName,
      accountNumber,
      ifscCode
    } = req.body;


    // --------------------------------
    // STEP 3: Basic Validation
    // --------------------------------

    const normalizedPayoutMethod =
      typeof payoutMethod === "string"
        ? payoutMethod.trim().toLowerCase()
        : "";

    const cleanBrand =
      typeof brand === "string"
        ? brand.trim()
        : "";

    const cleanCardNumber =
      typeof cardNumber === "string"
        ? cardNumber.trim()
        : "";

    const numericBalance = Number(balance);

    if (
      !cleanBrand ||
      cleanBrand.length > 100 ||
      cleanCardNumber.length < 4 ||
      cleanCardNumber.length > 100 ||
      !Number.isFinite(numericBalance) ||
      numericBalance <= 0 ||
      numericBalance > 1000000
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter valid gift card details."
      });
      return;
    }


    // --------------------------------
    // STEP 4: Purchase Screenshot Validation
    // --------------------------------

    const uploadedFile = req.file;

    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

    // ₹5,000 or above: screenshot mandatory
    if (numericBalance >= 5000 && !uploadedFile) {
      res.status(400).json({
        success: false,
        message: "Purchase screenshot is required for gift cards worth ₹5,000 or more."
      });
      return;
    }

    // Validate image type
    if (
      uploadedFile &&
      !allowedMimeTypes.includes(uploadedFile.mimetype)
    ) {
      res.status(400).json({
        success: false,
        message: "Only JPG, JPEG, PNG and WEBP images are allowed."
      });
      return;
    }

    // Validate image size
    if (
      uploadedFile &&
      uploadedFile.size > MAX_IMAGE_SIZE
    ) {
      res.status(400).json({
        success: false,
        message: "Purchase screenshot must not exceed 5 MB."
      });
      return;
    }


    // --------------------------------
    // STEP 5: Get Brand Rules from DB
    // --------------------------------

    client = await pool.connect();

    const brandResult = await client.query(
      `SELECT
        b.id,
        b.name,
        b.commission_rate,
        cr.payout_time,
        cr.requires_pin,
        cr.has_expiry,
        cr.expiry_optional,
        cr.helper_note,
        cr.is_active,
        cr.card_number_length,
        cr.card_number_pattern,
        cr.pin_length,
        cr.pin_pattern

      FROM brands b

      INNER JOIN card_rules cr
        ON cr.brand_id = b.id

      WHERE LOWER(b.name) = LOWER($1)

      LIMIT 1`,
      [cleanBrand]
    );

    if (brandResult.rows.length === 0) {
      res.status(400).json({
        success: false,
        message: "Selected brand is not available."
      });
      return;
    }

    const brandRule = brandResult.rows[0];

    if (brandRule.is_active !== true) {
      res.status(400).json({
        success: false,
        message: "This brand is currently unavailable."
      });
      return;
    }


    // --------------------------------
    // STEP 6: Card Number Validation
    // --------------------------------

    const cardLengthValue = brandRule.card_number_length;
    const cardPattern = brandRule.card_number_pattern;

    if (
      cardLengthValue !== null &&
      cardLengthValue !== undefined &&
      cardLengthValue !== ""
    ) {
      const cardLength = Number(cardLengthValue);

      if (!Number.isInteger(cardLength) || cardLength < 1) {
        throw new Error(
          "Invalid card number length configuration."
        );
      }

      if (cleanCardNumber.length !== cardLength) {
        res.status(400).json({
          success: false,
          message: `Card number must be exactly ${cardLength} characters long.`
        });
        return;
      }
    }

    if (
      typeof cardPattern === "string" &&
      cardPattern.trim() !== ""
    ) {
      let regex: RegExp;

      try {
        regex = new RegExp(cardPattern);
      } catch {
        throw new Error(
          "Invalid card number pattern configuration."
        );
      }

      if (!regex.test(cleanCardNumber)) {
        res.status(400).json({
          success: false,
          message: "Invalid card number format for this brand."
        });
        return;
      }
    }


    // --------------------------------
    // STEP 7: Validate PIN
    // --------------------------------

    const cleanPin =
      typeof pin === "string"
        ? pin.trim()
        : "";

    if (brandRule.requires_pin && !cleanPin) {
      res.status(400).json({
        success: false,
        message: "Gift card PIN is required."
      });
      return;
    }

    if (cleanPin.length > 100) {
      res.status(400).json({
        success: false,
        message: "Invalid gift card PIN."
      });
      return;
    }

    if (cleanPin) {

      const pinLengthValue = brandRule.pin_length;
      const pinPattern = brandRule.pin_pattern;

      if (
        pinLengthValue !== null &&
        pinLengthValue !== undefined &&
        pinLengthValue !== ""
      ) {
        const pinLength = Number(pinLengthValue);

        if (!Number.isInteger(pinLength) || pinLength < 1) {
          throw new Error(
            "Invalid PIN length configuration."
          );
        }

        if (cleanPin.length !== pinLength) {
          res.status(400).json({
            success: false,
            message: `PIN must be exactly ${pinLength} characters long.`
          });
          return;
        }
      }

      if (
        typeof pinPattern === "string" &&
        pinPattern.trim() !== ""
      ) {
        let regex: RegExp;

        try {
          regex = new RegExp(pinPattern);
        } catch {
          throw new Error(
            "Invalid PIN pattern configuration."
          );
        }

        if (!regex.test(cleanPin)) {
          res.status(400).json({
            success: false,
            message: "Invalid PIN format for this brand."
          });
          return;
        }
      }
    }


    // --------------------------------
    // STEP 8: Validate Expiry Date
    // --------------------------------

    const cleanExpiryDate =
      typeof expiryDate === "string" && expiryDate.trim()
        ? expiryDate.trim()
        : null;

    if (
      brandRule.has_expiry &&
      !brandRule.expiry_optional &&
      !cleanExpiryDate
    ) {
      res.status(400).json({
        success: false,
        message: "Gift card expiry date is required."
      });
      return;
    }

    if (!brandRule.has_expiry && cleanExpiryDate) {
      res.status(400).json({
        success: false,
        message: "Expiry date is not applicable for this brand."
      });
      return;
    }

    if (cleanExpiryDate) {

      const dateMatch =
        /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleanExpiryDate);

      if (!dateMatch) {
        res.status(400).json({
          success: false,
          message: "Invalid expiry date format."
        });
        return;
      }

      const [, year, month, day] = dateMatch;

      const date = new Date(
        Date.UTC(
          Number(year),
          Number(month) - 1,
          Number(day)
        )
      );

      if (
        date.getUTCFullYear() !== Number(year) ||
        date.getUTCMonth() !== Number(month) - 1 ||
        date.getUTCDate() !== Number(day)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid expiry date."
        });
        return;
      }
    }


    // --------------------------------
    // STEP 9: Calculate Commission
    // --------------------------------

    const commissionRate = Number(
      brandRule.commission_rate
    );

    if (
      !Number.isFinite(commissionRate) ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      throw new Error(
        "Invalid commission configuration."
      );
    }

    const commissionAmount = Number(
      (
        numericBalance * commissionRate / 100
      ).toFixed(2)
    );

    const finalPayoutAmount = Number(
      (
        numericBalance - commissionAmount
      ).toFixed(2)
    );

    if (finalPayoutAmount <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid payout amount."
      });
      return;
    }


    // --------------------------------
    // STEP 10: Validate Payout Details
    // --------------------------------

    const cleanWhatsapp =
      typeof whatsapp === "string"
        ? whatsapp.trim()
        : "";

    if (!/^[0-9]{10,15}$/.test(cleanWhatsapp)) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid WhatsApp number."
      });
      return;
    }

    if (!["upi", "bank"].includes(normalizedPayoutMethod)) {
      res.status(400).json({
        success: false,
        message: "Invalid payout method."
      });
      return;
    }

    const cleanUpiId =
      typeof upiId === "string"
        ? upiId.trim()
        : "";

    const cleanHolderName =
      typeof accountHolderName === "string"
        ? accountHolderName.trim()
        : "";

    const cleanAccountNumber =
      typeof accountNumber === "string"
        ? accountNumber.trim()
        : "";

    const cleanIfsc =
      typeof ifscCode === "string"
        ? ifscCode.trim().toUpperCase()
        : "";

    let payoutDetails: object;

    if (
      normalizedPayoutMethod === "upi" ||
      cleanHolderName.length < 2
    ) {

      const upiRegex =
        /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;

      if (!upiRegex.test(cleanUpiId)) {
        res.status(400).json({
          success: false,
          message: "Please enter a valid UPI ID."
        });
        return;
      }

      payoutDetails = {
        accountHolderName: cleanHolderName,
        upiId: cleanUpiId
      };

    } else {

      if (
        !cleanAccountNumber ||
        !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)
      ) {
        res.status(400).json({
          success: false,
          message: "Please enter valid bank account details."
        });
        return;
      }

      payoutDetails = {
        accountHolderName: cleanHolderName,
        accountNumber: cleanAccountNumber,
        ifscCode: cleanIfsc
      };
    }


    // --------------------------------
    // STEP 11: Encrypt Sensitive Data
    // --------------------------------

    const encryptedCardNumber =
      encrypt(cleanCardNumber);

    const encryptedPin = cleanPin
      ? encrypt(cleanPin)
      : null;

    const encryptedPayoutDetails = encrypt(
      JSON.stringify(payoutDetails)
    );


    // --------------------------------
    // STEP 12: Upload Image Path
    // --------------------------------

    const imageUrl = uploadedFile
      ? `/uploads/${uploadedFile.filename}`
      : null;


    // --------------------------------
    // STEP 13: Save Gift Card
    // --------------------------------

    await client.query("BEGIN");
    transactionStarted = true;

    const cardResult = await client.query(
      `INSERT INTO gift_cards (
        brand,
        card_number,
        pin,
        balance,
        price,
        commission_fee,
        expiry_date,
        seller_id,
        image_url,
        status,
        is_sold
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending',FALSE)

      RETURNING
        id,
        brand,
        balance,
        price,
        status,
        created_at`,
      [
        brandRule.name,
        encryptedCardNumber,
        encryptedPin,
        numericBalance,
        finalPayoutAmount,
        commissionRate,
        cleanExpiryDate,
        userId,
        imageUrl
      ]
    );

    const createdCard = cardResult.rows[0];


    // --------------------------------
    // STEP 14: Save Payout Details
    // --------------------------------

    const payoutResult = await client.query(
      `INSERT INTO card_payouts (
        gift_card_id,
        user_id,
        payout_amount,
        payout_type,
        payout_details,
        whatsapp_no,
        payout_status
      )
      VALUES ($1,$2,$3,$4,$5,$6,'PENDING')

      RETURNING
        id,
        gift_card_id,
        payout_amount,
        payout_type,
        payout_status`,
      [
        createdCard.id,
        userId,
        finalPayoutAmount,
        normalizedPayoutMethod,
        encryptedPayoutDetails,
        cleanWhatsapp
      ]
    );


    // --------------------------------
    // STEP 15: Save or Update Payout Profile
    // --------------------------------

    await client.query(
      `INSERT INTO user_payout_profiles (
        user_id,
        payout_method,
        payout_details,
        whatsapp_no
      )
      VALUES ($1,$2,$3,$4)

      ON CONFLICT (user_id)
      DO UPDATE SET
        payout_method = EXCLUDED.payout_method,
        payout_details = EXCLUDED.payout_details,
        whatsapp_no = EXCLUDED.whatsapp_no,
        updated_at = CURRENT_TIMESTAMP`,
      [
        userId,
        normalizedPayoutMethod,
        encryptedPayoutDetails,
        cleanWhatsapp
      ]
    );


    // --------------------------------
    // STEP 16: Commit Transaction
    // --------------------------------

    await client.query("COMMIT");
    transactionStarted = false;


    // --------------------------------
    // STEP 17: Telegram Admin Notification
    // --------------------------------

    try {

      await notifyAdminTelegram(
        [
          "🔔 <b>New Gift Card Sell Submitted!</b>",
          `<b>Card ID:</b> #${createdCard.id}`,
          `<b>Brand:</b> ${brandRule.name}`,
          `<b>Card Amount:</b> ₹${numericBalance.toLocaleString("en-IN")}`,
          `<b>Seller Name:</b> ${cleanHolderName || "N/A"}`,
          `<b>Purchase Screenshot:</b> ${imageUrl ? "Uploaded" : "Not Required"}`
        ].join("\n")
      );

    } catch (notificationError) {

      // Notification failure should not undo a saved gift card
      console.error(
        "Telegram Notification Error:",
        notificationError
      );
    }


    // --------------------------------
    // STEP 18: Safe API Response
    // --------------------------------

    res.status(201).json({
      success: true,
      message: "Gift card submitted successfully.",

      card: createdCard,

      payout: payoutResult.rows[0],

      commission: {
        rate: commissionRate,
        amount: commissionAmount
      },

      payoutTime: brandRule.payout_time
    });

  } catch (error) {

    if (client && transactionStarted) {

      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {

        console.error(
          "Transaction rollback failed:",
          rollbackError
        );
      }
    }

    console.error(
      "Create Gift Card Error:",
      error
    );

    next(error);

  } finally {

    client?.release();

  }
};

// --------------------------------
// GET USER PAYOUT PROFILE
// --------------------------------

export const getPayoutProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = Number(req.user?.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        success: false,
        message: "Please login first."
      });
      return;
    }

    const result = await pool.query(
      `SELECT
        payout_method,
        payout_details,
        whatsapp_no
       FROM user_payout_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) {
      res.status(200).json({
        success: true,
        data: null
      });
      return;
    }

    const profile = result.rows[0];
    let decryptedDetails: Record<string, any> = {};

    if (profile.payout_details) {
      try {
        const rawDecrypted = decrypt(profile.payout_details);
        decryptedDetails = rawDecrypted ? JSON.parse(rawDecrypted) : {};
      } catch (err) {
        console.error("Failed to decrypt/parse payout_details:", err);
        decryptedDetails = {};
      }
    }
    res.status(200).json({
      success: true,
      data: {
        payoutMethod: profile.payout_method,
        ...decryptedDetails,
        whatsapp: profile.whatsapp_no
      }
    });

  } catch (error) {
    console.error("Get Payout Profile Error:", error);

    next(error);
  }
};
// Get all brands for searchable autocomplete & popular tags
// Get all brands with their card rules
export const getBrands = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        b.id,
        b.name,
        b.is_popular,
        b.commission_rate,

        COALESCE(
          cr.payout_time,
          '15-30 Minutes after verification'
        ) AS payout_time,

        COALESCE(cr.requires_pin, false) AS requires_pin,
        COALESCE(cr.has_expiry, false) AS has_expiry,
        COALESCE(cr.expiry_optional, false) AS expiry_optional,
        cr.helper_note

      FROM public.brands AS b

      LEFT JOIN public.card_rules AS cr
        ON cr.brand_id = b.id
        AND cr.is_active = true

      ORDER BY
        b.is_popular DESC,
        b.name ASC
    `);

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (err: unknown) {
    console.error("Get brands error:", err);

    res.status(500).json({
      success: false,
      message: "Unable to fetch brands."
    });
  }
};
// Get all unsold gift cards
export const getGiftCards = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        id, 
        brand, 
        balance, 
        price, 
        status, 
        is_sold, 
        created_at 
      FROM gift_cards 
      WHERE (UPPER(status) = 'VERIFIED' OR UPPER(status) = 'AVAILABLE')
        AND (is_sold IS FALSE OR is_sold IS NULL)
      ORDER BY id DESC
    `);
    
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching marketplace cards:', err);
    res.status(500).json({ error: 'Failed to fetch gift cards' });
  }
};
// Buy Gift Card
// Buy Gift Card
export const buyGiftCard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cardId, buyerId } = req.body;

    if (!cardId) {
      res.status(400).json({ message: 'Card ID is required' })
      return;
    }

    // 1. Check if card exists
    const cardResult = await pool.query('SELECT * FROM gift_cards WHERE id = $1', [cardId]);
    if (cardResult.rows.length === 0) {
      res.status(404).json({ message: 'Gift card not found' });
      return;
    }

    const card = cardResult.rows[0];
    if (card.is_sold) {
      res.status(400).json({ message: 'Gift card is already sold' });
      return;
    }

    // 2. Safely parse buyerId
    const parsedBuyerId = buyerId ? Number(buyerId) : null;

    // 3. Update card: mark as sold and save buyer_id with RETURNING *
    const updatedCard = await pool.query(
      `UPDATE gift_cards 
       SET is_sold = true, buyer_id = $1 
       WHERE id = $2 
       RETURNING *`,
      [parsedBuyerId, cardId]
    );

    const updatedRow = updatedCard.rows[0];

    // 4. (Optional) Safely insert into transactions table if your database uses it
    try {
      await pool.query(
        `INSERT INTO transactions (gift_card_id, buyer_id, amount) 
         VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [cardId, parsedBuyerId || 1, card.price]
      );
    } catch (txnErr) {
      console.log('Transaction log note:', txnErr);
    }

    // 5. Send back response with BOTH naming styles so frontend modal never fails
    res.status(200).json({ 
      message: 'Gift card purchased successfully!',
      cardCode: updatedRow.card_number,  // Frontend ke purane modal support ke liye
      cardPin: updatedRow.pin,          // Frontend ke purane modal support ke liye
      card_number: updatedRow.card_number,
      pin: updatedRow.pin,
      brand: updatedRow.brand,
      card: updatedRow 
    });
  } catch (err: any) {
    console.error('Error buying gift card:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get cards bought by specific user
export const getMyPurchasedCards = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT gc.*, t.created_at as purchase_date 
       FROM transactions t 
       JOIN gift_cards gc ON t.gift_card_id = gc.id 
       WHERE t.buyer_id = $1 
       ORDER BY t.created_at DESC`,
      [userId]
    );
    res.status(200).json(result.rows);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
function safeDecrypt(value: unknown): string {
  if (!value) return "";
  const str = String(value).trim();
  if (!str) return "";

  try {
    return decrypt(str);
  } catch (err) {
    console.error("Failed to decrypt gift card field:", err);
    return "";
  }
}
// Get cards listed for sale by specific user (or logged-in user)
export const getMyListedCards = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = Number(req.user?.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        success: false,
        message: "Please login first."
      });
      return;
    }

    const result = await pool.query(
      `SELECT id, brand,card_number,pin, balance, price, status, expiry_date,is_sold, created_at
       FROM gift_cards
       WHERE seller_id = $1
       ORDER BY id DESC`,
      [userId]
    );
    const rows = result.rows.map((row: any) => ({
      ...row,
      card_number: safeDecrypt(row.card_number?? ""),
      pin: safeDecrypt(row.pin ??  ""),
    }));
    
    res.status(200).json(rows);
  } catch (err: any) {
    console.error("Get My Listed Cards Error:", err);
    res.status(500).json({ message: err.message || "Failed to fetch listed cards." });
  }
};
// Get Single User Activity & Stats
export const getUserActivity = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    // 1. Fetch user basic info
    const userResult = await pool.query(
      `SELECT id, name, email, COALESCE(role, 'user') as role, created_at FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 2. Fetch cards sold by this user (check seller_id or user_id)
    const soldCards = await pool.query(
      `SELECT id, brand, title, balance, price, status, is_sold, created_at 
       FROM gift_cards 
       WHERE seller_id = $1 OR user_id = $1 
       ORDER BY id DESC`,
      [userId]
    );

    // 3. Fetch cards bought by this user
    const boughtCards = await pool.query(
      `SELECT id, brand, title, balance, price, created_at 
       FROM gift_cards 
       WHERE buyer_id = $1 
       ORDER BY id DESC`,
      [userId]
    );

    res.status(200).json({
      user: userResult.rows[0],
      stats: {
        totalSold: soldCards.rows.length,
        totalBought: boughtCards.rows.length,
      },
      soldCards: soldCards.rows,
      boughtCards: boughtCards.rows,
    });
  } catch (err) {
    console.error('Error fetching user activity:', err);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
};

export const getBrandsWithRules = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        b.id AS brand_id,
        b.name AS brand_name,
        b.is_popular,
        b.commission_rate,
        r.id AS rule_id,
        COALESCE(r.payout_time, '15-30 mins') AS payout_time,
        COALESCE(r.requires_pin, TRUE) AS requires_pin,
        COALESCE(r.has_expiry, TRUE) AS has_expiry,
        COALESCE(r.expiry_optional, FALSE) AS expiry_optional,
        r.helper_note,
        COALESCE(r.is_active, TRUE) AS is_active
      FROM public.brands b
      LEFT JOIN public.card_rules r ON b.id = r.brand_id
      ORDER BY b.id ASC
    `);

    res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching brands with rules:', error);
    res.status(500).json({ success: false, message: 'Failed to load brand rules' });
  }
};

// Admin Panel se commission_rate (brands) aur rules (card_rules) save/update karna
export const saveBrandRule = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { brandId } = req.params;
    const {
      commission_rate,
      payout_time,
      requires_pin,
      has_expiry,
      expiry_optional,
      helper_note,
      is_active = true,
    } = req.body;

    if (!payout_time || String(payout_time).trim() === '') {
      return res.status(400).json({ success: false, message: 'Payout time is required' });
    }

    await client.query('BEGIN');

    if (commission_rate !== undefined && commission_rate !== null && commission_rate !== '') {
      await client.query(
        `UPDATE public.brands SET commission_rate = $1 WHERE id = $2`,
        [Number(commission_rate), Number(brandId)]
      );
    }

    const upsertQuery = `
      INSERT INTO public.card_rules (
        brand_id, payout_time, requires_pin, has_expiry, expiry_optional, helper_note, is_active, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      ON CONFLICT (brand_id)
      DO UPDATE SET
        payout_time = EXCLUDED.payout_time,
        requires_pin = EXCLUDED.requires_pin,
        has_expiry = EXCLUDED.has_expiry,
        expiry_optional = EXCLUDED.expiry_optional,
        helper_note = EXCLUDED.helper_note,
        is_active = EXCLUDED.is_active,
        updated_at = NOW()
      RETURNING *
    `;

    const ruleRes = await client.query(upsertQuery, [
      Number(brandId),
      String(payout_time).trim(),
      Boolean(requires_pin),
      Boolean(has_expiry),
      Boolean(expiry_optional),
      helper_note ?? null,
      Boolean(is_active),
    ]);

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Brand commission & card rules saved successfully!',
      rule: ruleRes.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error saving brand rule:', error);
    res.status(500).json({ success: false, message: 'Failed to save brand rule' });
  } finally {
    client.release();
  }
};

export const updatePayoutProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = Number(req.user?.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        success: false,
        message: "Please login first."
      });
      return;
    }

    const payoutMethod =
      String(req.body?.payoutMethod || "UPI").toUpperCase() === "BANK"
        ? "BANK"
        : "UPI";

    const accountHolderName = String(req.body?.accountHolderName || "").trim();
    const upiId = String(req.body?.upiId || "").trim();
    const bankAccountNumber = String(req.body?.bankAccountNumber || "").trim();
    const ifscCode = String(req.body?.ifscCode || "").trim().toUpperCase();
    const whatsappNo = String(req.body?.whatsapp || req.body?.whatsappNo || "").trim();

    if (!accountHolderName) {
      res.status(400).json({
        success: false,
        message: "Account holder name is required."
      });
      return;
    }

    const detailsPayload = {
      accountHolderName,
      upiId,
      upi: {
        upiId,
        upiName: accountHolderName,
      },
      bankAccountNumber,
      ifscCode,
      bank: {
        accountHolderName,
        accountNumber: bankAccountNumber,
        ifscCode,
      },
    };

    const encryptedDetails = encrypt(JSON.stringify(detailsPayload));

    await pool.query(
      `INSERT INTO user_payout_profiles (user_id, payout_method, payout_details, whatsapp_no, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET
         payout_method = EXCLUDED.payout_method,
         payout_details = EXCLUDED.payout_details,
         whatsapp_no = EXCLUDED.whatsapp_no,
         updated_at = NOW()`,
      [userId, payoutMethod, encryptedDetails, whatsappNo || null]
    );

    res.status(200).json({
      success: true,
      message: "Payout profile updated successfully."
    });
  } catch (error) {
    console.error("Update Payout Profile Error:", error);
    next(error);
  }
};
export const createCardRequest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const decodedUser = getOptionalUserFromHeader(req);
    const userId =
      decodedUser?.id ?? decodedUser?.userId ?? (req as any).user?.id ?? null;
    const isLoggedIn = Boolean(userId);

    const brand = String(req.body?.brand || "").trim();
    const desiredValue = Number(req.body?.desired_value);
    const contactInfo = String(req.body?.contact_info || "").trim();
    const notes = String(req.body?.notes || "").trim();

    if (!brand) {
      res.status(400).json({ message: "Brand is required." });
      return;
    }

    if (!Number.isFinite(desiredValue) || desiredValue <= 0) {
      res.status(400).json({ message: "Valid desired value is required." });
      return;
    }

    // Agar user login nahi hai toh contact_info compulsory hai
    if (!isLoggedIn && !contactInfo) {
      res.status(400).json({
        message: "Contact details are required when not logged in.",
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO card_requests
         (user_id, brand, desired_value, contact_info, notes, status)
       VALUES ($1, $2, $3, $4, $5, 'OPEN')
       RETURNING id, user_id, brand, desired_value, contact_info, notes, status, created_at`,
      [userId, brand, desiredValue, contactInfo || null, notes || null]
    );

    res.status(201).json({
      message: "Card request submitted successfully.",
      request: result.rows[0],
    });
  } catch (err: any) {
    console.error("createCardRequest error:", err);
    res.status(500).json({ message: "Failed to submit card request." });
  }
};