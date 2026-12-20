import { Request, Response } from 'express';
// 2. Get Pending Verification Queue
import { decrypt } from '../utils/crypto';
import { pool } from '../config/db';

// 1. Get Admin Stats (Dashboard Summary)
export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT COUNT(*) as total_cards FROM gift_cards');
    res.status(200).json({ 
      totalCards: result.rows[0].total_cards,
      activeUsers: 0 // aap apne hisab se expand kar sakte hain
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

export const getVerificationQueue = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT * FROM gift_cards WHERE LOWER(status) = 'pending' ORDER BY created_at DESC"
    );

    // Har card ke card_number aur pin ko decrypt karein
    const decryptedCards = result.rows.map((card) => ({
      ...card,
      card_number: decrypt(card.card_number),
      pin: decrypt(card.pin),
    }));

    // 🔴 Seedha decryptedCards array bhej dein
    res.status(200).json(decryptedCards);
  } catch (error) {
    console.error('Error fetching verification queue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
// 3. Get All Sell Requests
export const getSellRequests = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        gc.id,
        gc.brand,
        gc.card_number,
        gc.pin,
        gc.balance,
        gc.price,
        gc.status,
        gc.seller_id,
        gc.created_at,
        gc.is_sold,
        gc.rejection_reason, -- Yeh line yahan zaroor add kar dein
        u.email as seller_email
      FROM gift_cards gc
      LEFT JOIN users u ON gc.seller_id = u.id
      ORDER BY gc.id DESC
    `);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching sell requests:', err);
    res.status(500).json({ error: 'Failed to fetch sell requests' });
  }
};
// 4. Update Status (Verify or Reject)
export const updateSellRequestStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, reason } = req.body; // Yahan 'reason' bhi extract kar liya

  try {
    const result = await pool.query(
      `UPDATE gift_cards 
       SET status = $1, rejection_reason = $2 
       WHERE id = $3 RETURNING *`,
      [status, reason || null, id] // Agar reason nahi hai toh null save hoga
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sell request not found' });
    }

    res.status(200).json({ 
      message: `Card status updated to ${status} successfully`, 
      card: result.rows[0] 
    });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ error: 'Failed to update request status' });
  }
};
export const rejectSellRequest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    const result = await pool.query(
      `UPDATE gift_cards 
       SET status = 'REJECTED', rejection_reason = $1 
       WHERE id = $2 
       RETURNING *`,
      [rejection_reason, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Gift card request not found' });
    }

    res.status(200).json({ 
      message: 'Sell request rejected successfully', 
      card: result.rows[0] 
    });
  } catch (err) {
    console.error('Error rejecting sell request:', err);
    res.status(500).json({ error: 'Failed to reject sell request' });
  }
};
// 1. Get All Users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        id, 
        name, 
        email, 
        created_at 
      FROM users 
      ORDER BY id DESC
    `);

    // Agar status aur role column DB me nahi hai, toh runtime default values attach kar rahe hain
    const formattedRows = result.rows.map(user => ({
      ...user,
      role: user.role || 'user',
      status: user.status || 'active'
    }));

    res.status(200).json(formattedRows);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Toggle User Status (Block / Unblock)
export const toggleUserStatus = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET status = $1 WHERE id = $2 RETURNING id, status`,
      [status, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'User status updated successfully', user: result.rows[0] });
  } catch (err) {
    console.error('Error updating user status:', err);
    res.status(500).json({ error: 'Failed to update user status' });
  }
};

// Update User Role
export const updateUserRole = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { role } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET role = $1 WHERE id = $2 RETURNING id, role`,
      [role, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'User role updated successfully', user: result.rows[0] });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ error: 'Failed to update user role' });
  }
};
// Get Single User Activity & Stats (Filtered by User ID)
export const getUserActivity = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const userResult = await pool.query(
      `SELECT id, name, email, created_at FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 🛠️ Yahan 'rejection_reason' aur 'balance' ko select me add kiya gaya hai
    const soldCards = await pool.query(
      `SELECT id, brand, title, status, is_sold, price, balance, rejection_reason, created_at 
       FROM gift_cards 
       WHERE seller_id = $1 
       ORDER BY id DESC`,
      [userId]
    );

    res.status(200).json({
      user: {
        ...userResult.rows[0],
        role: 'user',
        status: 'active',
      },
      stats: {
        totalSold: soldCards.rows.length,
        totalBought: 0,
      },
      soldCards: soldCards.rows,
      boughtCards: [],
    });
  } catch (err) {
    console.error('Error fetching user activity:', err);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
};
// Fetch All Inventory Cards with Filters
export const getAllInventory = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        gc.id, 
        gc.brand,
        gc.card_number, 
        gc.pin, 
        gc.balance, 
        gc.price, 
        COALESCE(gc.status, 'PENDING') as status,
        gc.is_sold,
        gc.rejection_reason,
        gc.created_at,
        u.email as seller_email,
        u.name as seller_name
      FROM gift_cards gc
      LEFT JOIN users u ON gc.seller_id = u.id
      ORDER BY gc.id DESC
    `);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};
// Delete a gift card from inventory
export const deleteInventoryCard = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM gift_cards WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Gift card not found' });
      return;
    }

    res.status(200).json({ message: 'Gift card deleted successfully' });
  } catch (err) {
    console.error('Error deleting gift card:', err);
    res.status(500).json({ error: 'Failed to delete gift card' });
  }
};
// Fetch All Brands
export const getAllBrands = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM brands ORDER BY id DESC');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching brands:', err);
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
};
// Add or Update Brand with Commission Rate
export const createBrand = async (req: Request, res: Response): Promise<void> => {
  const { name, commission_rate } = req.body;
  try {
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Brand name is required' });
      return;
    }

    const cleanName = name.trim();
    const fee = commission_rate !== undefined ? Number(commission_rate) : 12.00;

    // INSERT karenge, agar brand pehle se hai (Conflict), toh commission_rate update kar denge
    const result = await pool.query(
      `INSERT INTO brands (name, commission_rate) 
       VALUES ($1, $2) 
       ON CONFLICT (name) 
       DO UPDATE SET commission_rate = EXCLUDED.commission_rate 
       RETURNING *`,
      [cleanName, fee]
    );

    res.status(201).json({ 
      message: 'Brand saved successfully', 
      brand: result.rows[0] 
    });
  } catch (err: any) {
    console.error('Error adding brand:', err);
    res.status(500).json({ error: err.message || 'Failed to add brand' });
  }
};

// Delete Brand
export const deleteBrand = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM brands WHERE id = $1', [id]);
    res.status(200).json({ message: 'Brand deleted successfully' });
  } catch (err) {
    console.error('Error deleting brand:', err);
    res.status(500).json({ error: 'Failed to delete brand' });
  }
};
export const getAllBuyOrders = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        gc.id, 
        gc.brand, 
        gc.price, 
        gc.balance, 
        gc.is_sold,
        gc.created_at,
        u.name as seller_name,
        u.email as seller_email,
        ub.name as buyer_name,
        ub.email as buyer_email
      FROM gift_cards gc
      LEFT JOIN users u ON gc.seller_id = u.id
      LEFT JOIN users ub ON gc.buyer_id = ub.id
      WHERE gc.is_sold = true
      ORDER BY gc.id DESC
    `);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching buy orders:', err);
    res.status(500).json({ error: 'Failed to fetch buy orders' });
  }
};


// Admin Brands section ke liye brands + card_rules list
export const getAdminBrandsWithRules = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        b.id AS brand_id,
        b.name,
        b.is_popular,
        b.commission_rate,

        r.id AS rule_id,
        COALESCE(r.payout_time, '15-30 mins') AS payout_time,
        COALESCE(r.requires_pin, TRUE) AS requires_pin,
        COALESCE(r.has_expiry, TRUE) AS has_expiry,
        COALESCE(r.expiry_optional, FALSE) AS expiry_optional,
        COALESCE(r.helper_note, '') AS helper_note,
        COALESCE(r.is_active, TRUE) AS is_active,

        -- Card Number Validation
        r.card_number_length,
        r.card_number_pattern,

        -- PIN Validation
        r.pin_length,
        r.pin_pattern,

        -- Brand Link
        r.check_now_link

      FROM public.brands b
      LEFT JOIN public.card_rules r
        ON b.id = r.brand_id

      ORDER BY b.id ASC
    `);

    res.status(200).json({
      success: true,
      brands: result.rows
    });

  } catch (error) {
    console.error('Error loading admin brands & rules:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to load brands and card rules'
    });
  }
};


// Add or Update Brand with Commission Rate
export const upsertBrandRule = async (req: Request, res: Response) => {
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

      // Card Number Validation
      card_number_length,
      card_number_pattern,

      // PIN Validation
      pin_length,
      pin_pattern,

      // Brand Link
      check_now_link,
    } = req.body;

    if (!payout_time || String(payout_time).trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Payout time is required'
      });
    }

    const id = Number(brandId);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid brand ID'
      });
    }

    // Validation values
    const cardLength =
      card_number_length === '' || card_number_length == null
        ? null
        : Number(card_number_length);

    const pinLength =
      pin_length === '' || pin_length == null
        ? null
        : Number(pin_length);

    // Check Card Number length
    if (
      cardLength !== null &&
      (!Number.isInteger(cardLength) || cardLength < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid card number length'
      });
    }

    // Check PIN length
    if (
      pinLength !== null &&
      (!Number.isInteger(pinLength) || pinLength < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid PIN length'
      });
    }

    // Check Regex patterns
    try {
      if (card_number_pattern) {
        new RegExp(String(card_number_pattern));
      }

      if (pin_pattern) {
        new RegExp(String(pin_pattern));
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid validation pattern'
      });
    }

    // Check Brand Link
    const brandLink = check_now_link
      ? String(check_now_link).trim()
      : null;

    if (brandLink) {
      let parsedUrl: URL;

      try {
        parsedUrl = new URL(brandLink);
      } catch {
        return res.status(400).json({
          success: false,
          message: 'Invalid brand link'
        });
      }

      if (parsedUrl.protocol !== 'https:') {
        return res.status(400).json({
          success: false,
          message: 'Brand link must use HTTPS'
        });
      }
    }

    await client.query('BEGIN');

    // Update Commission Rate
    if (
      commission_rate !== undefined &&
      commission_rate !== null &&
      commission_rate !== ''
    ) {
      await client.query(
        `UPDATE public.brands
         SET commission_rate = $1
         WHERE id = $2`,
        [Number(commission_rate), id]
      );
    }

    // Insert or Update Card Rules
    const upsertSql = `
      INSERT INTO public.card_rules (
        brand_id,
        payout_time,
        requires_pin,
        has_expiry,
        expiry_optional,
        helper_note,
        is_active,
        card_number_length,
        card_number_pattern,
        pin_length,
        pin_pattern,
        check_now_link,
        updated_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, NOW()
      )
      ON CONFLICT (brand_id)
      DO UPDATE SET
        payout_time = EXCLUDED.payout_time,
        requires_pin = EXCLUDED.requires_pin,
        has_expiry = EXCLUDED.has_expiry,
        expiry_optional = EXCLUDED.expiry_optional,
        helper_note = EXCLUDED.helper_note,
        is_active = EXCLUDED.is_active,
        card_number_length = EXCLUDED.card_number_length,
        card_number_pattern = EXCLUDED.card_number_pattern,
        pin_length = EXCLUDED.pin_length,
        pin_pattern = EXCLUDED.pin_pattern,
        check_now_link = EXCLUDED.check_now_link,
        updated_at = NOW()
      RETURNING *
    `;

    const saved = await client.query(upsertSql, [
      id,
      String(payout_time).trim(),
      Boolean(requires_pin),
      Boolean(has_expiry),
      Boolean(expiry_optional),
      helper_note ? String(helper_note).trim() : null,
      Boolean(is_active),
      cardLength,
      card_number_pattern
        ? String(card_number_pattern).trim()
        : null,
      pinLength,
      pin_pattern
        ? String(pin_pattern).trim()
        : null,
      brandLink,
    ]);

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Card rule & validation settings updated successfully!',
      rule: saved.rows[0],
    });

  } catch (error) {
    await client.query('ROLLBACK');

    console.error('Error saving card rule:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to update card rule'
    });

  } finally {
    client.release();
  }
};



export const getCardRequests = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
         cr.id,
         cr.user_id,
         cr.brand,
         cr.desired_value,
         cr.contact_info,
         cr.notes,
         cr.status,
         cr.created_at,
         u.name AS user_name,
         u.email AS user_email
       FROM card_requests cr
       LEFT JOIN users u ON u.id = cr.user_id
       ORDER BY cr.created_at DESC, cr.id DESC`
    );

    res.status(200).json({ requests: result.rows });
  } catch (err: any) {
    console.error("getCardRequests error:", err);
    res.status(500).json({ message: "Failed to load card requests." });
  }
};

export const updateCardRequestStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const requestId = Number(req.params.id);
    const nextStatus = String(req.body?.status || "").toUpperCase();
    const allowed = ["OPEN", "FULFILLED", "CLOSED"];

    if (!Number.isFinite(requestId) || requestId <= 0) {
      res.status(400).json({ message: "Invalid request ID." });
      return;
    }

    if (!allowed.includes(nextStatus)) {
      res.status(400).json({ message: "Invalid status value." });
      return;
    }

    const result = await pool.query(
      `UPDATE card_requests
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [nextStatus, requestId]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ message: "Request not found." });
      return;
    }

    res.status(200).json({
      success: true,
      request: result.rows[0],
    });
  } catch (err: any) {
    console.error("updateCardRequestStatus error:", err);
    res.status(500).json({ message: "Failed to update request status." });
  }
};