import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // 1. Authorization Header प्राप्त करें
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Please login first.",
      });
      return;
    }

    // 2. Token निकालें
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid token format.",
      });
      return;
    }

    // 3. Secret Key प्राप्त करें
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    // 4. JWT Verify करें
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    // 5. Token Payload Check करें
    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !Number.isSafeInteger(decoded.id) ||
      decoded.id <= 0
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid token payload.",
      });
      return;
    }

    // 6. User Information Request में Attach करें
    req.user = {
      id: decoded.id,
      email:
        typeof decoded.email === "string"
          ? decoded.email
          : undefined,
    };

    // 7. अगली प्रक्रिया पर जाएँ
    next();

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired login session.",
      });
      return;
    }

    next(error);
  }
};