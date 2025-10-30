 
import { useState,useEffect } from "react";


const LikedVideoCard = ({index,thumbnail,title,duration,views,owner,date}) => {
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
         
        </div>
      </div>
    </article>
  );
};

function LikedVideo() {

   const [LikedVideo, setLikedVideo] = useState([""]);
      const [loading, setLoading] = useState(true);
  
      useEffect(() => {
          const fetchHistory = async () => {
              const token = localStorage.getItem("token");
              if (!token) {
                  setLoading(false);
                  return;
              }
  
              try {
                  const res = await axios.get(
                      '/api/LikedVideo',
                      {}, // POST body (empty in this case)
                      {
                          headers: {
                              Authorization: `Bearer ${token}`,
                          },
                      }
                  );
                  setLikedVideo(res.data);
              } catch (err) {
                  console.error("Error fetching playlist", err);
              } finally {
                  setLoading(false);
              }
          };
          fetchHistory();
          
      }, []);
  
  
      if (loading) {
          return <div>Loading...</div>;
      }


    return(
          <>
            <div className="h-screen w-screen">
               <div className="w-[75%] h-full ml-56 mt-24">
                     <div class="grid h-3/4 grid-cols-3 place-content-stretch gap-4 ">
                       <div className="col-span-2 ml-3  rounded-xl overflow-y-auto">
                            <h1 className=" m-5 text-3xl "> Liked Video</h1>
                            <h2 className=" m-5 text-xl">All video</h2>
                            {
                              LikedVideo.map((item, index) => (
                                <LikedVideoCard
                                  key={index}
                                  index={index}
                                  thumbnail={item.thumbnail}
                                  title={item.title}
                                  duration={item.duration}
                                  views={item.views}
                                  owner={item.owner}
                                  date={item.date}
                                />
                              ))
                            }
                       </div>
                       
                     </div>
               </div>
            </div>
          </>
    )
}

export default LikedVideo;