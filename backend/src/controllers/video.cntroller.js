import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"




const History = asyncHandler(async (req, res) => {
  
        const user = await User.findById(req.user.id).select("watchHistory");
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
    
    if (!videoId) {
        throw new ApiError(400, "Video ID is required");
    }

    return res.status(200).json({
        success: true,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        id: videoId
    });
});

export {
        getUserPlaylist,
        History,
        WatchLater,
        LikedVideos,
        getvideo
};