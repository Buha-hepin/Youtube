import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";
const SERVER_HISTORY_URL = "http://localhost:8000/api/v1/users/History"; // backend route

function formatDuration(isoDuration = "") {
  if (!isoDuration) return "";
  const match = (isoDuration || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  const hours = parseInt(match[1] || 0, 10);
  const minutes = parseInt(match[2] || 0, 10);
  const seconds = parseInt(match[3] || 0, 10);
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatViews(viewString) {
  const views = Number(viewString || 0);
  if (views >= 1_000_000_000) return (views / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
  if (views >= 1_000_000) return (views / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (views >= 1_000) return (views / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(views);
}

function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const HistoryCard = ({ thumbnail, title, duration, views, owner, date, onPlay }) => (
  <article className="flex gap-4 w-[95%] mx-auto my-3 items-start p-3 rounded-2xl shadow-sm hover:shadow-md transition-shadow bg-neutral-900">
    <div className="relative w-56 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-neutral-700">
      <img src={thumbnail} alt="Video Thumbnail" className="w-full h-full object-cover" />
      <span className="absolute right-2 bottom-2 bg-black/75 text-white text-xs px-2 py-[2px] rounded-md">
        {duration}
      </span>
    </div>

    <div className="flex-1 min-w-0">
      <p className="text-lg text-gray-500 truncate">{title}</p>
      <p className="text-xs text-gray-500 truncate">{owner}</p>

      <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
        <span>{views} views</span>
        <span>•</span>
        <span>{date ? formatDate(date) : ""}</span>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button onClick={onPlay} className="px-2 py-1 text-sm rounded-lg text-white bg-indigo-600 hover:bg-indigo-700">
          Play
        </button>
        <button className="ml-auto px-2 py-1 text-lg rounded-lg text-white hover:bg-neutral-800">
          <i className="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  </article>
);

function History() {
  const [historyEntries, setHistoryEntries] = useState([]); // raw entries from backend
  const [videos, setVideos] = useState([]); // merged video details
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
  let cancelled = false;
  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("Token") || localStorage.getItem("token");
      console.log("DEBUG token:", token);
      if (!token) {
        // not authenticated — show empty history instead of an error
        if (!cancelled) {
          setHistoryEntries([]);
          setError(null);
          setLoading(false);
        }
        return;
      }

      const response = await fetch(SERVER_HISTORY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("DEBUG history response status:", response.status);
      const text = await response.text();
      console.log("DEBUG history raw body:", text);

      let data;
      try { data = JSON.parse(text); } catch { data = text; }

      if (!response.ok) {
        const msg = (data && data.message) || (data && data.error) || `Server ${response.status}`;
        throw new Error(msg);
      }

      // try possible shapes
      const entries = Array.isArray(data)
        ? data
        : data?.watchHistory || data?.data?.watchHistory || data?.data || [];
      console.log("DEBUG parsed history entries:", entries);

      if (!cancelled) setHistoryEntries(entries);
    } catch (err) {
      if (!cancelled) setError(err.message || "Failed to load history");
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  fetchHistory();
  return () => { cancelled = true; };
}, []);

  // 2) When historyEntries change, fetch YouTube details (in chunks)
  useEffect(() => {
    if (!historyEntries || historyEntries.length === 0) {
      setVideos([]);
      return;
    }

    let cancelled = false;
    const fetchVideoDetails = async () => {
      try {
        const ids = historyEntries.map(e => (typeof e === "string" ? e : e.videoId)).filter(Boolean);
        if (!ids.length) {
          setVideos([]);
          return;
        }

        const chunks = [];
        for (let i = 0; i < ids.length; i += 50) chunks.push(ids.slice(i, i + 50));

        const fetchedItems = [];
        for (const chunk of chunks) {
          const idStr = encodeURIComponent(chunk.join(","));
          const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${idStr}&key=${API_KEY}`;
          console.log("Fetching YouTube for ids:", chunk);
          const r = await fetch(url);
          const json = await r.json();
          console.log("YouTube chunk response:", json?.items?.length ?? 0);
          if (json.items && json.items.length) fetchedItems.push(...json.items);
        }

        const byId = {};
        fetchedItems.forEach(it => { byId[it.id] = it; });

        // Build fallback entries even if YouTube returned nothing for some ids
        const merged = historyEntries.map(entry => {
          const vid = typeof entry === "string" ? entry : entry.videoId;
          const watchedAt = typeof entry === "object" ? entry.watchedAt : null;
          const it = byId[vid];
          return {
            videoId: vid,
            thumbnail: it?.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,
            title: it?.snippet?.title || vid,
            duration: formatDuration(it?.contentDetails?.duration),
            views: formatViews(it?.statistics?.viewCount),
            owner: it?.snippet?.channelTitle || "",
            date: watchedAt || it?.snippet?.publishedAt
          };
        });

        if (!cancelled) setVideos(merged);
      } catch (err) {
        if (!cancelled) {setError(err.message || "Failed to fetch video details") 
          alert(err.message || "Failed to fetch video details") } ;
      }
    };

    fetchVideoDetails();
    return () => { cancelled = true; };
  }, [historyEntries]);

  if (loading) return <div className=" h-screen w-full flex justify-center items-center p-80">Loading...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] h-screen md:ml-56 ml-0 mt-24">
        <h1 className="text-4xl pl-5">Watch History</h1>
        <div className="mt-4">
          {videos.length ? (
            videos.map((item, index) => (
              <HistoryCard
                key={item.videoId || index}
                thumbnail={item.thumbnail}
                title={item.title}
                duration={item.duration}
                views={item.views}
                owner={item.owner}
                date={item.date}
                onPlay={() => navigate(`/video/play/${item.videoId}`)}
              />
            ))
          ) : (
            <p className="m-5 text-gray-400">No history available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default History;