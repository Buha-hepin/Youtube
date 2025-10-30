import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";


function formatViews(viewString) {
  const views = parseInt(viewString.replace(" views", ""), 10);
  
  if (views >= 1_000_000_000) {
    return (views / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + "B views";
  } else if (views >= 1_000_000) {
    return (views / 1_000_000).toFixed(1).replace(/\.0$/, '') + "M views";
  } else if (views >= 1_000) {
    return (views / 1_000).toFixed(1).replace(/\.0$/, '') + "K views";
  } else {
    return views + " views";
  }
}
function formatLikes(value, decimals = 1) {
  if (value === null || value === undefined) return "0";
  const num = Number(value);
  if (!isFinite(num)) return "0";

  const abs = Math.abs(num);
  if (abs < 1000) return String(num);

  const units = ["K", "M", "B", "T"];
  let unitIndex = -1;
  let reduced = abs;

  while (reduced >= 1000 && unitIndex < units.length - 1) {
    reduced = reduced / 1000;
    unitIndex++;
  }

  // Format with requested decimals, then trim trailing .0
  const fixed = Number(reduced.toFixed(decimals));
  const fixedStr = fixed % 1 === 0 ? String(Math.trunc(fixed)) : String(fixed);

  const sign = num < 0 ? "-" : "";
  return `${sign}${fixedStr}${units[unitIndex] ?? ""}`;
}
function formatPublishDate(dateString) {
  const date = new Date(dateString);

  // Example: 14 Oct 2025
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

const SideVideoCard = ({index,thumbnail,title,duration,views,owner,date}) => {
  return (
    <article className="flex gap-4 w-[95%] mx-auto my-3 items-start p-3 rounded-2xl shadow-sm hover:shadow-md transition-shadow bg-neutral-900">
      {/* Thumbnail */}
      <div className="relative w-56 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-neutral-700">
        <img
          src={thumbnail}
          alt="Video Thumbnail"
          className="w-full h-full object-cover"
        />
        {/* Duration badge */}
        <span className="absolute right-2 bottom-2 bg-black/75 text-white text-xs px-2 py-[2px] rounded-md">
          {duration}
        </span>
      </div>

      {/* Meta */}
      <div className="flex-1 min-w-0">
        
        <p className="text-lg text-gray-500  truncate">{title}</p>
        <p className="text-xs text-gray-500 truncate">{owner}</p>

        <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
          <span>{views} views</span>
          <span>•</span>
          <span>{`${new Date(date).getMonth() + 1}/${new Date(date).getFullYear()}`}</span>
        </div>
      </div>
    </article>
  );
};


function VideoInfoBar({ video }) {
 const [avatar, setAvatar] = useState(null);
  const [subscribers, setSubscribers] = useState('0');

  useEffect(() => {
    const fetchChannelData = async () => {
      try {
        // Fetch both avatar and subscriber count in one request
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${video.channelId}&key=${API_KEY}`
        );
        const data = await res.json();
        
        if (data.items && data.items.length > 0) {
          const channelData = data.items[0];
          setAvatar(channelData.snippet?.thumbnails?.medium?.url);
          setSubscribers(formatLikes(channelData.statistics?.subscriberCount || '0'));
        }
      } catch (error) {
        console.error("Error fetching channel data:", error);
      }
    };

    if (video.channelId) {
      fetchChannelData();
    }
  }, [video.channelId]);
   return (
    <div className="p-4 bg-black text-white">
      {/* Title */}
      <h2 className="text-xl font-semibold mb-2">{video.title}</h2>

      {/* Channel + Subscribe */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <img
            src={avatar || 'default-avatar-placeholder.png'}
            alt="channel"
            className="w-10 h-10 rounded-full border-2 border-gray-500"
          />
          <div>
            <p className="font-bold">{video.channelTitle}</p>
            <p className="text-sm text-gray-400">{subscribers} subscribers</p>
          </div>
        </div>
        <button className="bg-red-600 px-4 py-2 rounded-full font-semibold">
          Subscribe
        </button>
      </div>

      {/* Stats + Actions */}
      <div className="flex items-center justify-between border-t border-gray-700 pt-3">
        {/* Views & Date */}
        <p className="text-sm text-gray-400">
          {formatViews(video.views)}  * {formatPublishDate(video.publishedAt)}
        </p>

        {/* Actions */}
        <div className="flex space-x-4">
          <button className="flex items-center space-x-1 hover:text-gray-300">
           <i class="fa-solid fa-thumbs-up"></i> <span>{formatLikes(video.likes)}</span>
          </button>
          <button className="flex items-center space-x-1 hover:text-gray-300">
            <i class="fa-solid fa-thumbs-down"></i>
          </button>
          <button className="flex items-center space-x-1 hover:text-gray-300">
            <i class="fa-solid fa-share-nodes"></i>
          </button>
          <button className="flex items-center space-x-1 hover:text-gray-300">
            <i class="fa-solid fa-download"></i>
          </button>
        </div>
      </div>
    </div>
  );
}


function Video() {
    const { videoId } = useParams();
    const [video, setVideo] = useState(null);
    const [videoInfo, setVideoInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getVideoDetails = async (videoId) => {
        try {
            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${API_KEY}`
            );
            const data = await response.json();

            if (!data.items || data.items.length === 0) {
                throw new Error("Video not found");
            }

            const video = data.items[0];
            console.log(video);
            return {
                id: videoId,
                title: video.snippet.title,
                description: video.snippet.description,
                channelTitle: video.snippet.channelTitle,
                publishedAt: video.snippet.publishedAt,
                thumbnail: video.snippet.thumbnails.high.url,
                views: video.statistics.viewCount,
                likes: video.statistics.likeCount,
                comments: video.statistics.commentCount,
                channelId: video.snippet.channelId,
                cetagories: video.snippet.categoryId,
            };
        } catch (error) {
            console.error("Error fetching video details:", error);
            return null;
        }
    };

    useEffect(() => {
        const fetchVideoData = async () => {
            try {
                setLoading(true);
                // Fetch from your backend
                const token = localStorage.getItem("Token");
                const response = await fetch(`http://localhost:8000/api/v1/users/video/play/${videoId}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    alert("you don't have access to this video plaease login again");
                }

                const data = await response.json();
                setVideo(data);

                // Fetch additional details from YouTube API
                const details = await getVideoDetails(videoId);
                setVideoInfo(details);
            } catch (error) {
                setError(error.message);
                console.error('Error fetching video:', error);
            } finally {
                setLoading(false);
            }
        };

        if (videoId) {
            fetchVideoData();
        }
    }, [videoId]);

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
    if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;
    if (!video || !videoInfo) return <div className="flex justify-center items-center h-screen">Video not found</div>;

    return (
        <div className="h-screen w-screen">
            <div className="w-[100%-25%] h-screen ml-56 mt-10">
                <div className="w-full max-w-full h-full max-h-screen p-5 flex">
                    <div className="w-9/12 h-screen aspect-video rounded-lg mt-4 shadow-md overflow-hidden">
                        <div className="aspect-video">
                          {console.log(video)}
                         {console.log(videoInfo)}
                            <iframe
                                className="w-full h-full"
                                src={video.embedUrl}
                                title="YouTube video player"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            />
                        </div>
                        <div className="w-full h-14 aspect-video rounded-lg bg-neutral-800">
                            {videoInfo && <VideoInfoBar video={videoInfo} />}
                        </div>
                    </div>
                    <div className='w-[30%] h-screen m-[1%] rounded-lg  bg-slate-700'>
                      /*fetch video and make for loop for video compopnents */
                        < SideVideoCard/>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Video;