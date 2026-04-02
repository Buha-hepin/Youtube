import React from 'react';




import { useEffect, useState } from 'react';
const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";

function formatDuration(isoDuration) {
  // Example: PT4M6S → 4:06
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);

  const hours = parseInt(match[1] || 0, 10);
  const minutes = parseInt(match[2] || 0, 10);
  const seconds = parseInt(match[3] || 0, 10);

  let finalTime = "";
  if (hours > 0) {
    finalTime += `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  } else {
    finalTime += `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }

  return finalTime;
}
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
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
const PlaylistCard = ({index,thumbnail,title,duration,views,owner,date}) => {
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

        {/* Actions */}
        <div className="flex items-center gap-2 mt-3">
          <button className=" px-2 py-1 text-sm rounded-lg text-red-600 hover:bg-neutral-800">
            <span className="text-sm text-white ">Play</span>
          </button>
          <button className="ml-auto px-2 py-1 text-lg rounded-lg text-white hover:bg-neutral-800">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </article>
  );
};


function PlayList() {
  const [playlist, setPlaylist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState(null);
  

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        const storedUser = localStorage.getItem("User");
        const token = localStorage.getItem("Token");
        const userId = localStorage.getItem("_id");
        if (!token && !storedUser && !userId) {
          // not authenticated — don't throw; return empty playlist
          setPlaylist([]);
          setError(null);
          setLoading(false);
          return;
        }

        const response = await fetch(`http://localhost:8000/api/v1/users/playlist/${userId}`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
         
        });
       
        // Log response for debugging
        
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch playlist");
        }

        setPlaylist(data?.data?.playList || []);
        
      } catch (err) {
        console.error("Error fetching playlist:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchVideoDetails = async () => {
      if (!playlist.length) return;
      
      try {
        const videoDetails = [];
        for (const id of playlist) {
          const response = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${id}&key=${API_KEY}`
          );
          const data = await response.json();
          if (data.items?.[0]) {
            videoDetails.push(data.items[0]);
          }
        }
        setVideos(videoDetails)
      } catch (error) {
        console.error("Error fetching video details:", error);
      }
    };
    fetchPlaylist();
    fetchVideoDetails();
  }, [playlist]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] h-screen md:ml-56 ml-0 mt-24">
        <h1 className='text-4xl pl-5'>Playlists</h1>
        {videos.map((item, index) => (
          <PlaylistCard 
            key={item.id}
            index={index}
            thumbnail={item.snippet.thumbnails.medium.url}
            title={item.snippet.title}
            duration={formatDuration(item.contentDetails.duration)}
            views={formatViews(item.statistics.viewCount)}
            owner={item.snippet.channelTitle}
            date={formatDate(item.snippet.publishedAt)}
          />
        ))}
      </div>
    </div>
  );
}
export default PlayList;