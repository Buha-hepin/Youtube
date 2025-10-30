import React from 'react'
import Navbar from './components/Navbar'
import SideBars from './components/SideBars'
import { Outlet } from 'react-router-dom'

function Layout() {
  return (
    <>
      <SideBars />
         <Navbar />
      <Outlet/>
     
    
    
    </>
  )
}

export default Layout