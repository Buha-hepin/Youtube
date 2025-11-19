import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"


const resolveUserId = (req) => req.user?._id || req.user?.id || null;

const History = asyncHandler(async (req, res) => {
  
        const user = await User.findById(req.user._id).select("watchHistory");
        if (!user){ throw new ApiError(404, "User not found")}

        res.json(user.watchHistory);
});

const getUserPlaylist = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .select("playList")
      .lean();

    if (!user) {
      throw new ApiError(404, "User not found");
    }
    const UserPlaylist = user.playList || [];
    return res.status(200).json({
      success: true,
      data: {
        playList: UserPlaylist
      }
    });
  } catch (error) {
    console.error("Playlist fetch error:", error); // Debug log
    throw new ApiError(500, error?.message || "Failed to fetch playlist");
  }
});

const WatchLater = asyncHandler(async (req, res) => {
  
        const user = await User.findById(req.user.id).select("watchLater");
        if (!user){
            throw new ApiError(404, "User not found")
        }
        res.json(user.watchLater);
});

const LikedVideos = asyncHandler(async (req, res) => {
  
        const user = await User.findById(req.user.id).select("likedVideos");
        if (!user){ 
            throw new ApiError(404, "User not found")   
        }   
        res.json(user.likedVideos);
});

const getvideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) throw new ApiError(400, "Video ID is required");

  // Update user's history when authenticated
  try {
    const userId = resolveUserId(req);
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        if (!Array.isArray(user.watchHistory)) user.watchHistory = [];

        // Remove existing occurrence (compare by videoId string)
        user.watchHistory = user.watchHistory.filter(
          (entry) => String(entry?.videoId) !== String(videoId)
        );

        // Add new entry at front
        user.watchHistory.unshift({ videoId: String(videoId), watchedAt: new Date() });

        // Cap history size
        const MAX_HISTORY = 200;
        if (user.watchHistory.length > MAX_HISTORY) {
          user.watchHistory = user.watchHistory.slice(0, MAX_HISTORY);
        }

        await user.save();
      }
    }
  } catch (err) {
    console.error("Failed to update watchHistory:", err);
    // don't block returning video on history update failure
  }

  return res.status(200).json({
    success: true,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    id: videoId
  });
});

const AddToPlaylist = asyncHandler(async (req, res) => {
    // Implementation for adding video to playlist
    const {videoId} = req.body;

   //check video id is provided or not ...
    if(!videoId) {
         throw new ApiError( 400,"Video ID is required")
    } 

     //get token from local storage
     const userToken = localStorage.getItem('Token')
      if(!userToken) {
        throw new ApiError(400,"User not authenticated")
      }

      //find user by token
      const user  = await User.findOne({token: userToken})
      if(!user) {
        throw new ApiError(404,"User not found")
      }

      // add video to playlist
      user.playList.push(videoId)
      await user.save()

      return res.status(200).json({
        success: true,
        message: "Video added to playlist successfully"
      });
});

const AddLikeVideo = asyncHandler(async (req, res) => {
    // Implementation for adding video to liked videos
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
    // Implementation for adding video to watch later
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