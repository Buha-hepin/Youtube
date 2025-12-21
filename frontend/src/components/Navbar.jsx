import React, { useEffect, useState } from 'react';
import me from'/src/image/you.png'
import { NavLink } from 'react-router-dom';

function Navbar(){
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("Token") || localStorage.getItem("token");
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("http://localhost:8000/api/v1/users/Setting", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }
        if (!res.ok) return;
        const u = data?.data || data?.user || data;
        if (!cancelled) setUser(u);
      } catch (e) {
        // ignore
      }
    })();

    return () => { cancelled = true; };
  }, []);

    return (
        <>
    <div className="nevbar  h-16 w-full pl-56 bg-black  fixed logo1 z-40">
        <div className="h-16 w-full bg-black flex justify-center items-center" >
          <div className='h-9 w-10/12  flex justify-center'>
             <div className="search h-full w-2/4 ml-3/4  rounded-full flex border-2 border-solid border-neutral-500">
               <input type="text" className='h-full w-full rounded-l-full bg-transparent'/>
               <div className="box div w-16 h-full bg-transparent rounded-r-full border-l-2 border-solid border-neutral-500 justify-center items-center flex text-white"><i className="fa-solid fa-magnifying-glass"></i></div>
             </div>
             <div className='box h-full w-9 ml-4 rounded-full bg-neutral-800 border-2 border-solid border-neutral-500 justify-center items-center flex'><i className="fa-solid fa-microphone"></i></div>
          </div>
          <div className="div flex ">


         <button className="plus-popup bell-icon box h-8 w-8 flex border-2 border-solid border-neutral-500 rounded-full justify-center items-center" > 
          <i className="fa-regular fa-square-plus"></i> 
        </button>
           <div className="box h-8 w-8 ml-3 border-2 border-solid border-neutral-500 rounded-full flex justify-center items-center"> <i className="fa-regular fa-bell"></i></div>
          <div className="div h-8 w-8 ml-3 ">
            {user ? (
              <NavLink to="/Setting" className="flex items-center">
                <img
                  src={user.avatar || me}
                  alt="profile"
                  className="rounded-full w-8 h-8 object-cover border-2 border-neutral-700"
                />
              </NavLink>
            ) : (
              <img className='rounded-full w-8 h-8' src={me} />
            )}
          </div>
          </div>
          {user ? null : (
            <NavLink to="/login">
              <button className='plus-popup bell-icon  h-10 w-24 mx-3 flex border-2 border-solid border-neutral-500 rounded-full justify-center items-center bg-white text-black'>login</button>
            </NavLink>
          )}
        </div>
      </div>
        </>
    ) 
}
  

export default Navbar