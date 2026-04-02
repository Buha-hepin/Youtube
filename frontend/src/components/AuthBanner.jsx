import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AuthBanner(){
  const navigate = useNavigate()
  const [show, setShow] = useState(false)

  useEffect(()=>{
    try{
      const hidden = sessionStorage.getItem('hideAuthBanner') === '1'
      if(hidden) return
      const token = localStorage.getItem('Token') || localStorage.getItem('token')
      if(!token) setShow(true)
    }catch(e){ setShow(true) }
  }, [])

  if(!show) return null

  function closeOnce(){
    sessionStorage.setItem('hideAuthBanner','1')
    setShow(false)
  }

  return (
    <div className="mx-auto mt-20 z-50 w-11/12 md:w-3/4 lg:w-2/3">
      <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white rounded-xl shadow-xl p-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-white/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 100 12A6 6 0 0010 2z" />
              <path d="M4 18a8 8 0 0112 0H4z" />
            </svg>
          </div>
          <div>
            <div className="font-semibold text-lg">Welcome — get the most out of the app</div>
            <div className="text-sm text-white/90">Sign in to like videos, subscribe, and save playlists.</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={()=>navigate('/login')} className="px-4 py-2 bg-white text-black rounded-full font-medium shadow hover:opacity-90">Sign in</button>
          <button onClick={()=>navigate('/login')} className="px-4 py-2 border border-white/30 rounded-full text-white/95 hover:bg-white/10">Create account</button>
          <button onClick={closeOnce} aria-label="dismiss" className="ml-2 text-white/80 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
