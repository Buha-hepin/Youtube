import React, { useEffect, useState } from "react";

const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";
const WATCH_API = "http://localhost:8000/api/v1/users/watchLater"; // try this first
const WATCH_API_ALT = "http://localhost:8000/api/v1/users/WatchLater"; // fallback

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

const WatchLaterCard = ({ thumbnail, title, duration, views, owner, date, onPlay }) => (
  <article className="max-w-xs bg-neutral-900 m-3 shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer">
    <div className="relative">
      <img className="w-full h-44 object-cover" src={thumbnail} alt={title} />
      <span className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
        {duration}
      </span>
    </div>
    <div className="p-4 flex gap-3">
      <img className="w-8 h-8 rounded-full object-cover" src={`https://i.ytimg.com/vi/${thumbnail?.split("/vi/")[1]?.split("/")[0] || ""}/default.jpg`} alt="" />
      <div className="flex flex-col">
        <h3 className="text-sm font-semibold line-clamp-2">{title}</h3>
        <p className="text-xs text-gray-500">{owner}</p>
        <p className="text-xs text-gray-500">{views} • {formatDate(date)}</p>
        <div className="mt-2">
          <button onClick={onPlay} className="px-3 py-1 rounded bg-indigo-600 text-white text-sm">Play</button>
        </div>
      </div>
    </div>
  </article>
);

export default function WatchLater() {
  const [ids, setIds] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchIds = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("Token") || localStorage.getItem("token");
      if (!token) {
        // not authenticated — don't show an error page, just show empty list
        if (!cancelled) {
          setError(null);
          setIds([]);
          setLoading(false);
        }
        return;
      }

      const tryFetch = async (url, method = "GET") => {
        const res = await fetch(url, {
          method,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }
        if (!res.ok) throw new Error(data?.message || `Server ${res.status}`);
        return data;
      };

      try {
        let data;
        try {
          data = await tryFetch(WATCH_API, "GET");
        } catch {
          data = await tryFetch(WATCH_API_ALT, "POST");
        }

        const raw = Array.isArray(data) ? data : data?.watchLater || data?.data?.watchLater || data?.data || [];
        const normalized = raw.map(r => (typeof r === "string" ? r : r?.videoId || "")).filter(Boolean);
        if (!cancelled) setIds(normalized);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch watch later");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchIds();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!ids || ids.length === 0) {
      setVideos([]);
      return;
    }

    let cancelled = false;
    const fetchDetails = async () => {
      try {
        const chunks = [];
        for (let i = 0; i < ids.length; i += 50) chunks.push(ids.slice(i, i + 50));
        const items = [];
        for (const chunk of chunks) {
          const idStr = encodeURIComponent(chunk.join(","));
          const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${idStr}&key=${API_KEY}`;
          const res = await fetch(url);
          const json = await res.json();
          if (json.items && json.items.length) items.push(...json.items);
        }
        const byId = {};
        items.forEach(it => { byId[it.id] = it; });
        const merged = ids.map(id => {
          const it = byId[id];
          return {
            videoId: id,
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
  }, [ids]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] h-screen md:ml-56 ml-0 mt-24">
        <h1 className="text-4xl pl-5">Watch Later</h1>
        <div className="flex flex-wrap justify-start gap-4 p-5">
          {videos.length ? videos.map((v, idx) => (
            <WatchLaterCard
              key={v.videoId || idx}
              thumbnail={v.thumbnail}
              title={v.title}
              duration={v.duration}
              views={v.views}
              owner={v.owner}
              date={v.date}
              onPlay={() => window.location.assign(`/video/play/${v.videoId}`)}
            />
          )) : <p className="m-5 text-gray-400">No watch later videos</p>}
        </div>
      </div>
    </div>
  );
}