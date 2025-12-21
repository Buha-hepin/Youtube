import logo from '/src/image/logo.png';
import carry from '/src/image/carry.jpg';
import college from '/src/image/college.jpg';
import gurukul from '/src/image/gurukul.jpg';
import nitish from '/src/image/nitish.jpg';
import { Link,NavLink } from 'react-router-dom';


function SideBars() {
  return (
    <>
    
      <div className="container text-white h-screen max-w-56 min-w-56 bg-transparent overflow-y-scroll z-50   fixed">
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
         {/* re create this portion with fatch the subscribers from database .........................................................................................................................................................................................*/}
       <div className="manu2 all flex-col place-items-center">
          <div className="manu h-28 w-full font-medium text-sm   ">
            <div className=' h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center '>  Subscription </div>
            <div className='box h-9 w-11/12 pl-3 rounded-lg  flex justify-start items-center'> <div className="div h-6 w-6"> <img className='rounded-full' src={gurukul} /> </div><p className='pl-4'>   Surat gurukul</p></div>
            <div className='box h-9 w-11/12 pl-3 rounded-lg  flex justify-start items-center'> <div className="div h-6 w-6"> <img className='rounded-full' src={college} /></div><p className='pl-4'>   Apana college</p></div>
            <div className='box h-9 w-11/12 pl-3 rounded-lg flex justify-start items-center '> <div className="div h-6 w-6"> <img className='rounded-full' src={nitish}/></div><p className=' pl-4'>  Nitish Rajput</p></div>
            <div className='box h-9 w-11/12 pl-3 rounded-lg  flex justify-start items-center'> <div className="div h-6 w-6"> <img className='rounded-full' src={carry} /></div><p className='pl-4'>   Carry Minati</p></div>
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

       <hr  className='  line w-5/6 h-1 ml-3 font-light text-slate-900'/>
        </div>

      </div> 
    </>
  )
}

export default SideBars
