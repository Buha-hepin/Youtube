import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, createBrowserRouter, createRoutesFromElements, RouterProvider } from 'react-router-dom';

import './index.css';
import Home from "./components/Home.jsx";
import Subcription from './components/Subscription.jsx';  
import History from './components/History.jsx';
import PlayList from './components/PlayList.jsx';
import WatchLater from './components/WatchLater.jsx';
import LikedVideo from './components/LikedVideo.jsx';
import Layout from './Layout.jsx';
import LoginRegister from './components/LoginRegister.jsx';
import Video from './components/video.jsx';
import Setting from './components/Setting.jsx';
import Search from './components/Search.jsx';


const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Routes with Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="subscription" element={<Subcription />} />
        <Route path="history" element={<History />} />
        <Route path="playlist" element={<PlayList />} />
        <Route path="watchlater" element={<WatchLater />} />
        <Route path="likedvideo" element={<LikedVideo />} />
        <Route path="video/play/:videoId" element={<Video />} />
        <Route path="Setting" element={<Setting/>}/>
        <Route path='Search' element={<Search/>}/>
        <Route path='Search/:text' element={<Search/>}/> 

       
      </Route>

      {/* Routes without Layout */}
      <Route path="login" element={<LoginRegister />} />
      <Route path="register" element={<LoginRegister />} />
      
    </>
  )
);


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <>
      <RouterProvider router={router}/>
    </>
  </React.StrictMode>,
)
