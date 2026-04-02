import React, { useEffect, useState } from 'react';
import logo from '/src/image/logo.png';
import carry from '/src/image/carry.jpg';
import college from '/src/image/college.jpg';
import gurukul from '/src/image/gurukul.jpg';
import nitish from '/src/image/nitish.jpg';
import { Link,NavLink } from 'react-router-dom';


function SideBars() {
  const [openMobile, setOpenMobile] = useState(false);

  useEffect(() => {
    const onToggle = () => setOpenMobile(v => !v);
    window.addEventListener('toggle-sidebar', onToggle);
    return () => window.removeEventListener('toggle-sidebar', onToggle);
  }, []);

  return (
    <>
      {/* desktop sidebar */}
      <div className="hidden md:block md:fixed md:top-0 md:left-0 md:h-screen w-56 bg-transparent overflow-y-auto z-50">
        <div className="  div flex sticky top-0 w-full h-11 ">
         <div className="  logo h-11 w-full justify-around text-white text-2xl flex ">
           <div className='flex justify-center shadow-2xl shadow-black-900 bg-transparent items-center'>
            <NavLink to="/" className="flex justify-center items-center pt-4" >
            <img  className=' w-2/4 ' src={logo}/>
            </NavLink>
           </div>
         </div>
        </div>
        <div className="elements w-full h-full">
        <div className="manu all flex-col place-items-center">
           <div className="manu h-28 w-full pt-4 font-medium text-sm   ">
              <NavLink to="/" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-solid fa-house text-white"></i> 
                <p className='pl-4 text-white'>Home</p>
              </NavLink>

              <NavLink to="/subscription" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-solid fa-clapperboard text-white"></i> 
                <p className='pl-4 text-white'>Subscription</p>
              </NavLink>
          </div>
        </div>
         <hr className='line w-5/6 h-1 ml-3 font-light ' />

       <div className="manu2 all flex-col place-items-center">
          <div className="manu h-28 w-full font-medium text-sm   ">
              <div className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                You <p className='pl-4'><i className="fa-solid fa-chevron-right "></i></p>
              </div> 

              <NavLink to="/history" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-solid fa-clock-rotate-left text-white"></i> 
                <p className='pl-4 text-white'>History</p>
              </NavLink>

              <NavLink to="/playlist" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-solid fa-film text-white"></i> 
                <p className='pl-4 text-white'>Playlist</p>
              </NavLink>

              <NavLink to="/watchlater" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-regular fa-clock text-white"></i> 
                <p className='pl-4 text-white'>Watch Later</p>
              </NavLink>

              <NavLink to="/likedvideo" className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center text-white'>
                <i className="fa-regular fa-thumbs-up text-white"></i> 
                <p className='pl-4 text-white'>Liked Videos</p>
              </NavLink>
          </div>
       </div>

       <hr  className='line mt-20 w-5/6 h-1 ml-3 font-light text-slate-900'/>

       <div className="manu2 all flex-col place-items-center">
          <div className="manu h-28 w-full font-medium text-sm   ">
            <div className=' h-9 w-11/12 pl-3 rounded-lg  flex justify-start items-center'> <p className='pl-0 font-medium'>Explore</p></div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center '> <i className="fa-solid fa-fire-flame-curved"></i>  <p className='pl-4'></p>Trending</div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center'> <i className="fa-solid fa-bag-shopping"></i> <p className='pl-4'>   Shopping</p></div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center'><i className="fa-solid fa-music"></i> <p className='pl-4'>  Music</p></div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center '> <i className="fa-solid fa-podcast"></i><p className=' pl-4'>  Prodcast</p></div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center'><i className="fa-regular fa-lightbulb"></i> <p className='pl-4'>   Courses</p></div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center '> <i className="fa-solid fa-trophy"></i> <p className='pl-4'></p>  Sports</div>
            <div className=' box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center'> <i className="fa-regular fa-newspaper"></i><p className='pl-4'>   News</p></div>
          </div>
       </div>

       <hr  className='line mt-44 w-5/6 h-1 ml-3 font-light text-slate-900'/>
        
       
       <div className="manu h-28 w-full font-medium text-sm   ">
        <NavLink to="/Setting">
          <div className='box h-9 w-11/12 pl-3 rounded-lg text-white flex justify-start items-center '><i className="fa-solid fa-gear"></i> <p className=' pl-4'>  Settings</p></div>
        </NavLink>
       </div>

       
        </div>

      </div>

      {/* mobile overlay sidebar */}
      {openMobile ? (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-neutral-900 text-white h-full overflow-y-auto shadow-xl">
            <div className="p-3 flex items-center justify-between">
              <img src={logo} className="w-24" alt="logo" />
              <button aria-label="Close menu" onClick={()=>setOpenMobile(false)} className="p-2 mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-3">
              {/* replicate key nav items for mobile */}
              <NavLink to="/" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>Home</NavLink>
              <NavLink to="/subscription" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>Subscription</NavLink>
              <NavLink to="/history" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>History</NavLink>
              <NavLink to="/playlist" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>Playlist</NavLink>
              <NavLink to="/watchlater" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>Watch Later</NavLink>
              <NavLink to="/likedvideo" onClick={()=>setOpenMobile(false)} className='block py-2 px-2 rounded hover:bg-white/5'>Liked Videos</NavLink>
            </div>
          </div>
          <div className="flex-1 bg-black/60" onClick={()=>setOpenMobile(false)} />
        </div>
      ) : null}
    </>
  )
}

export default SideBars
