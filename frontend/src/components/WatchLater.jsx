import React from "react";

import { useEffect, useState } from "react";  

const WatchLaterCard =({index,thumbnail,title,duration,views,owner,date})=>{
    return (
        <>
          <div className="max-w-xs bg-neutral-900 m-3 shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer">
      {/* Thumbnail */}
      <div className="relative flex m-1 justify-center">
        <img
          className="w-full h-44 object-cover rounded-lg "
          src="https://via.placeholder.com/300x200"
          alt=""
        />
        <span className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
          12:34
        </span>
      </div>

      {/* Video Info */}
      <div className="p-4 flex gap-3">
        <img
          className="w-8 h-8 rounded-full object-cover"
          src="https://via.placeholder.com/40"
          alt=""
        />
        <div className="flex flex-col">
          <h3 className="text-sm font-semibold line-clamp-2">
            Sample Watch Later Video Title Goes Here
          </h3>
          <p className="text-xs text-gray-500">Channel Name</p>
          <p className="text-xs text-gray-500">
            1.2M views • 2 weeks ago
          </p>
        </div>
      </div>
    </div>
        </>
    )
}

function WatchLater() {


  const [WatchLater, setWatchLater] = useState([""]);
      const [loading, setLoading] = useState(true);
  
      useEffect(() => {
          const fetchPlaylist = async () => {
              const token = localStorage.getItem("token");
              if (!token) {
                  setLoading(false);
                  return;
              }
  
              try {
                  const res = await axios.get(
                      '/api/WatchLater',
                      {}, // POST body (empty in this case)
                      {
                          headers: {
                              Authorization: `Bearer ${token}`,
                          },
                      }
                  );
                  setWatchLater(res.data);
              } catch (err) {
                  console.error("Error fetching playlist", err);
              } finally {
                  setLoading(false);
              }
          };
  
          fetchPlaylist();
      }, []);
  
  
      if (loading) {
          return <div>Loading...</div>;
      }


  return (
   <>                  
        <div className="h-screen w-screen">
            <div className="w-[100%-25%] h-screen ml-56 mt-24 ">
                <h1 className='text-4xl pl-5'>Watch Later</h1>
                   <div className="flex flex-wrap justify-start gap-4 p-5">
                         {
                        WatchLater.map((item, index) => (
                            <WatchLaterCard 
                               key={index}
                               thumbnail={item.thumbnail}
                               title={item.title}
                               duration={item.duration}
                               views={item.views}
                               owner={item.owner}
                               date = {item.createdAt}
                              />
                        ))
                      }
                   </div>
                 
            </div>
        </div>

   </>
  );
}

export default WatchLater;