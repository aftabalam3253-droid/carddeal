import { Request, Response } from 'express';
import pool from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
// --- User Model Helpers (Directly inside Controller) ---
export interface IUserKYC {
  fullName: string;
  docType: string;
  docNumber: string;
  docImage: string;
}

export class UserModel {
  // User ki KYC details update karne ke liye query function
  static async updateKyc(userId: number, kycData: IUserKYC) {
    const query = `
      UPDATE users 
      SET kyc_status = $1, 
          kyc_full_name = $2, 
          kyc_doc_type = $3, 
          kyc_doc_number = $4, 
          kyc_doc_image = $5, 
          kyc_submitted_at = NOW() 
      WHERE id = $6
      RETURNING id, name, email, kyc_status;
    `;
    
    const values = [
      'pending', 
      kycData.fullName, 
      kycData.docType, 
      kycData.docNumber, 
      kycData.docImage, 
      userId
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // ID se user ko find karne ke liye helper
  static async findById(userId: number) {
    const query = `SELECT id, name, email, kyc_status, role FROM users WHERE id = $1`;
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  }
}

// Register User
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const userExist = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExist.rows.length > 0) {
      res.status(400).json({ message: 'User already exists with this email' });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user into database
    const newUser = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, hashedPassword]
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser.rows[0],
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// Login User
export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      res.status(400).json({ message: 'Invalid email or password' });
      return;
    }

    const user = userResult.rows[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ message: 'Invalid email or password' });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
// GET: User Profile details fetch karne ke liye
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT id, name, email, whatsapp_no, payout_type, upi_id, upi_name, 
              bank_acc_no, ifsc_code, bank_holder_name, kyc_status 
       FROM users WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: "Server error" });
  }
};
export const submitKyc = async (req: Request, res: Response) => {
  try {
    // req.user ya req.userId jo bhi aap authentication middleware se nikalte hain
    const userId = req.user?.id; 
    const { fullName, docType, docNumber } = req.body;

    if (!fullName || !docType || !docNumber) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const query = `
      UPDATE users 
      SET kyc_status = $1, 
          kyc_full_name = $2, 
          kyc_doc_type = $3, 
          kyc_doc_number = $4, 
          kyc_submitted_at = NOW() 
      WHERE id = $5
    `;

    // Status ko 'pending' set kar rahe hain taaki admin baad me verify kar sake
    await pool.query(query, ['pending', fullName, docType, docNumber, userId]);

    res.status(200).json({ success: true, message: "KYC submitted successfully! Pending admin verification." });
  } catch (error) {
    console.error("Error submitting KYC:", error);
    res.status(500).json({ success: false, message: "Server error during KYC submission" });
  }
};