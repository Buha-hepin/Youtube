import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    avatar: {
      type: String,
      default: ""
    },
    coverImage: {
      type: String,
      default: ""
    },

    // store external video IDs (YouTube ids) as strings
    playList: [
      {
        type: String
      }
    ],

    // watchHistory as objects with videoId (string) and watchedAt
    watchHistory: [
      {
        videoId: { type: String },
        watchedAt: { type: Date, default: Date.now }
      }
    ],

    password: {
      type: String,
      required: [true, "Password is required"]
    },

    
    token: {
      type: String,
      default: ""
    },

    // liked videos and watchLater store video ids as strings
    likedVideos: [
      {
        type: String
      }
    ],
    watchLater: [
      {
        type: String
      }
    ]
  },
  {
    timestamps: true
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
      fullName: this.fullName
    },
    process.env.TOKEN_SECRET,
    {
      expiresIn: process.env.TOKEN_EXPIRY || "1d"
    }
  );
};

export const User = mongoose.model("User", userSchema);