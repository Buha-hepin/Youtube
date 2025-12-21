import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";

const resolveUserId = (req) => req.user?._id || req.user?.id || null;

const History = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("watchHistory");
  if (!user) throw new ApiError(404, "User not found");
  res.json(user.watchHistory);
});

const getUserPlaylist = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("playList").lean();
    if (!user) throw new ApiError(404, "User not found");
    const UserPlaylist = user.playList || [];
    return res
    .status(200)
    .json({
      success: true,
      data: { playList: UserPlaylist }
    });
  } catch (error) {
    console.error("Playlist fetch error:", error);
    throw new ApiError(500, error?.message || "Failed to fetch playlist");
  }
});

const WatchLater = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("watchLater");
  if (!user) throw new ApiError(404, "User not found");
  res.json(user.watchLater);
});

const LikedVideos = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("likedVideos");
  if (!user) throw new ApiError(404, "User not found");
  res.json(user.likedVideos);
});

const getvideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) throw new ApiError(400, "Video ID is required");

  try {
    const userId = resolveUserId(req);
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        if (!Array.isArray(user.watchHistory)) user.watchHistory = [];

        user.watchHistory = user.watchHistory.filter(
          (entry) => String(entry?.videoId) !== String(videoId)
        );

        user.watchHistory.unshift({ videoId: String(videoId), watchedAt: new Date() });

        const MAX_HISTORY = 200;
        if (user.watchHistory.length > MAX_HISTORY) {
          user.watchHistory = user.watchHistory.slice(0, MAX_HISTORY);
        }

        await user.save();
      }
    }
  } catch (err) {
    console.error("Failed to update watchHistory:", err);
  }

  return res.status(200).json({
    success: true,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    id: videoId
  });
});

const AddToPlaylist = asyncHandler(async (req, res) => {
  const targetUserId = req.params.id || resolveUserId(req);
  const { videoId } = req.body;

  if (!videoId) throw new ApiError(400, "Video ID is required");
  if (!targetUserId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(targetUserId);
  if (!user) throw new ApiError(404, "User not found");

  if (!Array.isArray(user.playList)) user.playList = [];

  if (!user.playList.some((v) => String(v) === String(videoId))) {
    user.playList.push(String(videoId));
    await user.save();
  }

  return res.status(200).json({
    success: true,
    message: "Video added to playlist successfully",
    playList: user.playList
  });
});

const AddLikeVideo = asyncHandler(async (req, res) => {
  // Toggle like for authenticated user (or route param user)
  const targetUserId = req.params.id || resolveUserId(req);
  const { videoId } = req.body;

  if (!videoId) throw new ApiError(400, "Video ID is required");
  if (!targetUserId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(targetUserId);
  if (!user) throw new ApiError(404, "User not found");

  if (!Array.isArray(user.likedVideos)) user.likedVideos = [];

  const exists = user.likedVideos.some((v) => String(v) === String(videoId));
  if (exists) {
    user.likedVideos = user.likedVideos.filter((v) => String(v) !== String(videoId));
  } else {
    user.likedVideos.push(String(videoId));
  }

  await user.save();

  return res.status(200).json({
    success: true,
    liked: !exists,
    message: exists ? "Video removed from liked videos" : "Video added to liked videos",
    likedVideos: user.likedVideos
  });
});

const addInHistory = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) throw new ApiError(400, "Video ID is required");

  const userId = resolveUserId(req);
  if (!userId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (!Array.isArray(user.watchHistory)) user.watchHistory = [];

  user.watchHistory = user.watchHistory.filter((entry) => String(entry?.videoId) !== String(videoId));
  user.watchHistory.unshift({ videoId: String(videoId), watchedAt: new Date() });

  const MAX_HISTORY = 200;
  if (user.watchHistory.length > MAX_HISTORY) {
    user.watchHistory = user.watchHistory.slice(0, MAX_HISTORY);
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Video added to history successfully",
    watchHistory: user.watchHistory
  });
});

const addInWatchLater = asyncHandler(async (req, res) => {
  // Toggle watchLater for authenticated user (or route param user)
  const targetUserId = req.params.id || resolveUserId(req);
  const { videoId } = req.body;

  if (!videoId) throw new ApiError(400, "Video ID is required");
  if (!targetUserId) throw new ApiError(401, "Unauthorized");

  const user = await User.findById(targetUserId);
  if (!user) throw new ApiError(404, "User not found");

  if (!Array.isArray(user.watchLater)) user.watchLater = [];

  const exists = user.watchLater.some((v) => String(v) === String(videoId));
  if (exists) {
    user.watchLater = user.watchLater.filter((v) => String(v) !== String(videoId));
  } else {
    user.watchLater.push(String(videoId));
  }

  await user.save();

  return res.status(200).json({
    success: true,
    inWatchLater: !exists,
    message: exists ? "Video removed from watch later" : "Video added to watch later",
    watchLater: user.watchLater
  });
});

export {
  getUserPlaylist,
  History,
  WatchLater,
  LikedVideos,
  getvideo,
  AddToPlaylist,
  AddLikeVideo,
  addInHistory,
  addInWatchLater
};