import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "Unauthorized. Token missing." });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Use the same secret you used in loginUser
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_development_secret');
        
        // Attach the decoded token payload to the request object
        (req as any).user = decoded; 
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
};