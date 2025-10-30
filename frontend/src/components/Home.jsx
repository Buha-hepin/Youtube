
import React, { useState, useEffect} from 'react';
import { Link,NavLink } from 'react-router-dom';

 
const pageToken = "";
const API_KEY = "AIzaSyByI6dHoSFJ13TaYIt2TFl9RfcaFCU8COk"; // Replace with your real key
let API_URL = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&videoCategoryId=10&maxResults=50&key=${API_KEY}`;
API_URL += `&pageToken=${pageToken}`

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



const Card =({index,thumbnail,title,duration,views,owner,date,avatar,id})=>{
    return (
        <>
         <NavLink to={`/video/play/${id}`}>
            <div key={index} className="max-w-xs  m-1 shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer hover:bg-neutral-900">
      {/* Thumbnail */}
      <div className=" flex m-1 justify-center">
        <img
          className="w-full h-44 object-cover rounded-lg "
          src={thumbnail}
          alt=""
        />
        <span className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
          {formatDuration(duration)}
        </span>
      </div>

      {/* Video Info */}
      <div className="p-4 flex gap-3">
        <img
          className="w-8 h-8 rounded-full object-cover"
          src={avatar}
          alt=""
        />
        <div className="flex flex-col">
          <h3 className="text-sm font-semibold line-clamp-2">
            {title}
          </h3>
          <p className="text-xs text-gray-500">{owner}</p>
          <p className="text-xs text-gray-500">
            {views} • {date}
          </p>
        </div>
      </div>
          </div>
         </NavLink>
        </>
    )
}

const fetchAvatar = async (Id) => {
  const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${Id}&key=${API_KEY}`);
  const data = await res.json();
  return data.items[0]?.snippet?.thumbnails?.medium?.url || "";
};



function Home(){
  const [videos, setVideos] = useState([]);

useEffect(() => {
  const fetchVideosWithAvatars = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();

    const videosWithAvatars = await Promise.all(
      data.items.map(async (item) => {
        const avatarUrl = await fetchAvatar(item.snippet.channelId);
        return { ...item, avatarUrl };
      })
    );

    setVideos(videosWithAvatars);
  };

  fetchVideosWithAvatars();
}, []);

  
    return(
        <>         
          <div className="h-screen w-screen">
               <div className="w-[100%-25%] h-screen ml-56 mt-24 ">
                <div className="flex flex-wrap justify-evenly gap-4 p-5">
                  {console.log(videos)}
                    {videos.map((item) => (
                    <Card
                      key={item.id}
                      thumbnail={item.snippet.thumbnails.medium.url}
                      title={item.snippet.title}
                      duration={item.contentDetails.duration}
                      views={formatViews(item.statistics.viewCount)}
                      owner={item.snippet.channelTitle}
                      date={formatDate(item.snippet.publishedAt)}
                      avatar={item.avatarUrl}
                      id = {item.id}
                    />
                   ))}
                 
                 </div>
               </div>
          </div>
          
         
         
        </>
    )
}
export default Home