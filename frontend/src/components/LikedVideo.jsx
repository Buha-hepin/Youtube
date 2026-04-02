import React, { useEffect, useState } from "react";

const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";
const LIKED_API = "http://localhost:8000/api/v1/users/likedVideos"; // adjust if your backend route differs

function formatDuration(isoDuration = "") {
  if (!isoDuration) return "";
  const m = (isoDuration || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  const h = Number(m[1] || 0);
  const mm = Number(m[2] || 0);
  const s = Number(m[3] || 0);
  if (h > 0) return `${h}:${String(mm).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${mm}:${String(s).padStart(2, "0")}`;
}

function formatViews(viewString) {
  const v = Number(viewString || 0);
  if (v >= 1_000_000_000) return (v / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B views";
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M views";
  if (v >= 1_000) return (v / 1_000).toFixed(1).replace(/\.0$/, "") + "K views";
  return v + " views";
}

function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const LikedVideoCard = ({ thumbnail, title, duration, views, owner, date }) => (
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
        <span>{views}</span>
        <span>•</span>
        <span>{formatDate(date)}</span>
      </div>

      <div className="flex items-center gap-2 mt-3">
       
      </div>
    </div>
  </article>
);

export default function LikedVideo() {
  const [likedIds, setLikedIds] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1) fetch liked video ids from backend
  useEffect(() => {
    let cancelled = false;
    const fetchLiked = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("Token") || localStorage.getItem("token");
        if (!token) {
          // unauthenticated — show empty liked list instead of an error
          if (!cancelled) {
            setLikedIds([]);
            setError(null);
          }
          return;
        }

        // try GET first (backend may expose GET /likedVideos)
        let res = await fetch(LIKED_API, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });

        // if GET not allowed, try POST (some of your routes use POST)
        if (res.status === 404 || res.status === 405) {
          res = await fetch(LIKED_API, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          });
        }

        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }

        if (!res.ok) {
          const msg = (data && (data.message || data.error)) || `Server ${res.status}`;
          throw new Error(msg);
        }

        // support shapes: array, {likedVideos: [...]}, {data:{likedVideos: [...]}}
        const ids = Array.isArray(data)
          ? data
          : data?.likedVideos || data?.data?.likedVideos || data?.data || [];

        // normalize to array of strings
        const normalized = ids.map(i => (typeof i === "string" ? i : i?.videoId || "")).filter(Boolean);
        if (!cancelled) setLikedIds(normalized);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch liked videos");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchLiked();
    return () => { cancelled = true; };
  }, []);

  // 2) fetch YouTube details for likedIds (in chunks)
  useEffect(() => {
    if (!likedIds || likedIds.length === 0) {
      setVideos([]);
      return;
    }

    let cancelled = false;
    const fetchDetails = async () => {
      try {
        const chunks = [];
        for (let i = 0; i < likedIds.length; i += 50) chunks.push(likedIds.slice(i, i + 50));

        const fetched = [];
        for (const chunk of chunks) {
          const idStr = encodeURIComponent(chunk.join(","));
          const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${idStr}&key=${API_KEY}`;
          const r = await fetch(url);
          const json = await r.json();
          if (json.items && json.items.length) fetched.push(...json.items);
        }

        const map = {};
        fetched.forEach(it => { map[it.id] = it; });

        // preserve order of likedIds
        const merged = likedIds.map(id => {
          const it = map[id];
          return {
            id,
            thumbnail: it?.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
            title: it?.snippet?.title || id,
            duration: formatDuration(it?.contentDetails?.duration),
            views: formatViews(it?.statistics?.viewCount),
            owner: it?.snippet?.channelTitle || "",
            date: it?.snippet?.publishedAt || ""
          };
        });

        if (!cancelled) setVideos(merged);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch video details");
      }
    };

    fetchDetails();
    return () => { cancelled = true; };
  }, [likedIds]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] h-screen md:ml-56 ml-0 mt-24">
        <h1 className="text-4xl pl-5">Liked Videos</h1>
        <div className="mt-4">
          {videos.length ? (
            videos.map((v, idx) => (
              <LikedVideoCard
                key={v.id || idx}
                index={idx}
                thumbnail={v.thumbnail}
                title={v.title}
                duration={v.duration}
                views={v.views}
                owner={v.owner}
                date={v.date}
              />
            ))
          ) : (
            <p className="m-5 text-gray-400">No liked videos</p>
          )}
        </div>
      </div>
    </div>
  );
}