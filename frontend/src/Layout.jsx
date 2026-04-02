import React from 'react'
import Navbar from './components/Navbar'
import AuthBanner from './components/AuthBanner'
import SideBars from './components/SideBars'
import { Outlet } from 'react-router-dom'

function Layout() {
  return (
    <>
      <SideBars />
         <Navbar />
      <AuthBanner />
      <Outlet/>
     
    
    
    </>
  )
}

export default Layout