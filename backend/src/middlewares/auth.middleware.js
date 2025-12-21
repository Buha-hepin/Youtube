import JWT from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import dotenv from "dotenv";
dotenv.config();

const verifyJWT = asyncHandler(async (req, _, next) => {
    try {
        // Get token from multiple sources
        const token = req.cookies?.accessToken || 
                     req.header("Authorization")?.replace("Bearer ", "") ||
                     req.body?.token;

        // Debug log
        
        
        if (!token) {
            throw new ApiError(401, "Please login first");
        }

        if (!process.env.TOKEN_SECRET) {
            console.error("TOKEN_SECRET missing in environment");
            throw new ApiError(500, "Server configuration error");
        }

        try {
            const decodedToken = JWT.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decodedToken.userid)
                .select("-password -refreshToken")
                .lean();

            if (!user) {
                throw new ApiError(401, "User not found");
            }
            req.user = user;
            next();

        } catch (jwtError) {
            if (jwtError.name === 'TokenExpiredError') {
                throw new ApiError(401, "Token has expired. Please login again");
                 {alert("Session expired. Please login again."); window.location.href="/login";}
            }
            if (jwtError.name === 'JsonWebTokenError') {
                throw new ApiError(401, "Invalid token. Please login again");
            }
            throw new ApiError(401, "Token verification failed");
        }

    } catch (error) {
        next(error);
    }
});

export { verifyJWT };