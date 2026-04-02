import React, { useState, useEffect } from "react";

import { NavLink, useParams } from "react-router-dom";

const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk";
// YouTube API maxResults default
const POPULAR_URL = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&maxResults=24&key=${API_KEY}`;
const SEARCH_URL = (q) => `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=50&q=${encodeURIComponent(q)}&key=${API_KEY}`;

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatDuration(isoDuration) {
  const match = isoDuration?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  const hours = parseInt(match[1] || 0, 10);
  const minutes = parseInt(match[2] || 0, 10);
  const seconds = parseInt(match[3] || 0, 10);
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatViews(viewString) {
  const views = Number(viewString || 0);
  if (views >= 1_000_000_000) return (views / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B views";
  if (views >= 1_000_000) return (views / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M views";
  if (views >= 1_000) return (views / 1_000).toFixed(1).replace(/\.0$/, "") + "K views";
  return `${views} views`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const Card = ({ index, thumbnail, title, duration, views, owner, date, avatar, id }) => (
  <NavLink to={`/video/play/${id}`}>
    <div key={index} className="max-w-xs m-1 shadow-lg text-white rounded-lg overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer hover:bg-neutral-900">
      <div className="relative flex m-1 justify-center">
        <img className="w-full h-44 object-cover rounded-lg" src={thumbnail} alt={title} />
        <span className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
          {formatDuration(duration)}
        </span>
      </div>
      <div className="p-4 flex gap-3">
        <img className="w-8 h-8 rounded-full object-cover" src={avatar} alt={owner} />
        <div className="flex flex-col">
          <h3 className="text-sm font-semibold line-clamp-2">{title}</h3>
          <p className="text-xs text-gray-500">{owner}</p>
          <p className="text-xs text-gray-500">{views} • {date}</p>
        </div>
      </div>
    </div>
  </NavLink>
);

async function fetchAvatarForChannels(channelIds) {
  if (!channelIds.length) return {};
  const ids = channelIds.join(",");
  const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${ids}&key=${API_KEY}`);
  const data = await res.json();
  const map = {};
  (data.items || []).forEach(item => {
    map[item.id] = item.snippet?.thumbnails?.medium?.url || "";
  });
  return map;
}

function Search() {
    const [videos, setVideos] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
    
      // number to show on page
      const DISPLAY_COUNT = 24;
    
const { text } = useParams();

      useEffect(() => {
        async function loadPopular(){
          setLoading(true);
          setError(null);
          try {
            const res = await fetch(POPULAR_URL);
            if (!res.ok) throw new Error(`YouTube API error ${res.status}`);
            const data = await res.json();
            const items = (data.items || []).map(item => ({
              id: item.id,
              title: item.snippet.title,
              thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || "",
              duration: item.contentDetails?.duration || "",
              views: item.statistics?.viewCount || "0",
              channelTitle: item.snippet.channelTitle,
              channelId: item.snippet.channelId,
              publishedAt: item.snippet.publishedAt
            }));

            const shuffled = shuffleArray(items);
            const selected = shuffled.slice(0, Math.min(DISPLAY_COUNT, shuffled.length));
            const channelIds = Array.from(new Set(selected.map(i => i.channelId).filter(Boolean)));
            const avatarsMap = await fetchAvatarForChannels(channelIds);

            const normalized = selected.map(i => ({
              id: i.id,
              snippet: {
                thumbnails: { medium: { url: i.thumbnail } },
                title: i.title,
                channelTitle: i.channelTitle,
                publishedAt: i.publishedAt
              },
              contentDetails: { duration: i.duration },
              statistics: { viewCount: i.views },
              avatarUrl: avatarsMap[i.channelId] || ""
            }));

            setVideos(normalized);
          } catch (err) {
            console.error(err);
            setError(err.message || "Failed to load videos");
          } finally {
            setLoading(false);
          }
        }

        async function searchVideos(q){
          setLoading(true);
          setError(null);
          try{
            const sres = await fetch(SEARCH_URL(q));
            if (!sres.ok) throw new Error(`YouTube Search API error ${sres.status}`);
            const sdata = await sres.json();
            const ids = (sdata.items || []).map(it => it.id?.videoId).filter(Boolean);
            if (!ids.length){
              setVideos([]);
              setLoading(false);
              return;
            }

            const vidRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${ids.join(",")}&key=${API_KEY}`);
            if (!vidRes.ok) throw new Error(`YouTube Videos API error ${vidRes.status}`);
            const vidData = await vidRes.json();

            const items = (vidData.items || []).map(item => ({
              id: item.id,
              title: item.snippet.title,
              thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || "",
              duration: item.contentDetails?.duration || "",
              views: item.statistics?.viewCount || "0",
              channelTitle: item.snippet.channelTitle,
              channelId: item.snippet.channelId,
              publishedAt: item.snippet.publishedAt
            }));

            const channelIds = Array.from(new Set(items.map(i => i.channelId).filter(Boolean)));
            const avatarsMap = await fetchAvatarForChannels(channelIds);

            const normalized = items.map(i => ({
              id: i.id,
              snippet: {
                thumbnails: { medium: { url: i.thumbnail } },
                title: i.title,
                channelTitle: i.channelTitle,
                publishedAt: i.publishedAt
              },
              contentDetails: { duration: i.duration },
              statistics: { viewCount: i.views },
              avatarUrl: avatarsMap[i.channelId] || ""
            }));

            setVideos(normalized);
          }catch(err){
            console.error(err);
            setError(err.message || "Search failed");
          }finally{
            setLoading(false);
          }
        }

        if (text && text.trim()){
          searchVideos(text.trim());
        } else {
          loadPopular();
        }

      }, [text]);
    
      if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
      if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;
    
  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] h-screen md:ml-56 ml-0 mt-24">
        <div className="flex flex-wrap justify-evenly gap-4 p-5">
          {videos.map((item, idx) => (
            <Card
              key={item.id}
              index={idx}
              thumbnail={item.snippet.thumbnails.medium.url}
              title={item.snippet.title}
              duration={item.contentDetails.duration}
              views={formatViews(item.statistics.viewCount)}
              owner={item.snippet.channelTitle}
              date={formatDate(item.snippet.publishedAt)}
              avatar={item.avatarUrl}
              id={item.id}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Search;