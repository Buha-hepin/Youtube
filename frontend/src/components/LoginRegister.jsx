import React, { useState } from "react";
import background from '../image/background.jpg';
import { NavLink } from "react-router-dom";




export default function LoginRegister() {
    //login state
  const [loginForm, setloginForm] = useState({
    email: "",
    password: "",
  });

  //register state
  const [registerForm, setregisterForm] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    avatar: null,   
    coverImage: null,
  });
    
  
  const [isRightPanel, setIsRightPanel] = useState(false);
  const [message, setMessage] = useState("");

const handleChange = (e, formType) => {
  const { name, value, files } = e.target;

  console.log(e.target.type)

  if (formType === "signin") {
    setloginForm((prev) => ({ ...prev, [name]: value }));
  } else {
    if (files) {
      // For avatar and coverImage
      setregisterForm((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setregisterForm((prev) => ({ ...prev, [name]: value }));
    }
  }
};

  // Handle login
  const handlelogin = async (e) => {
    e.preventDefault();
    localStorage.clear()
    try {
      const res = await fetch("http://localhost:8000/api/v1/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
          credentials: "include"
      });
   console.log(res)
      const data = await res.json();
      const token = data?.data?.Token
      if (res.ok) {
        setMessage("Login successful!");
        localStorage.setItem('Token', token)
        localStorage.setItem('User', JSON.stringify(loginForm))
        localStorage.setItem('_id', data?.data?.logedInUser?._id)
      } else {
        setMessage(data.message || "Login failed!");
      }
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong during Sign In.");
    }
  };

  // Handle  register
  const handleregister = async (e) => {
    e.preventDefault();
        const formData = new FormData();
    formData.append("username", registerForm.username);
    formData.append("email", registerForm.email);
    formData.append("password", registerForm.password);
    formData.append("fullName", registerForm.fullName);
    if (registerForm.avatar) formData.append("avatar", registerForm.avatar);
    if (registerForm.coverImage) formData.append("coverImage", registerForm.coverImage);

    try {
      const res = await fetch("http://localhost:8000/api/v1/users/register", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        alert('Account created successfully! Please login.')
        console.log("Signed Up:", data);
      } else {
        alert('Signup failed')
        setMessage(data.message || "Signup failed!");
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong during Sign Up.')
      setMessage("Something went wrong during Sign Up.");
    }
  };

  return (
  <>
    <img className='h-screen w-screen z-0 bg-fill object-cover' src={background}  />
  
     
      <div
        className={`absolute top-[15%] left-[30%] bg-transparent bg-white rounded-xl shadow-2xl overflow-hidden w-[768px] max-w-full min-h-[570px] transition-all duration-700`}>
        {/* register */}
        <div
          className={`absolute top-0 h-full transition-all duration-700 left-0 w-1/2 ${
            isRightPanel
              ? "translate-x-full opacity-100 z-20"
              : "opacity-0 z-10"
          }`}>
          <form
            onSubmit={handleregister}
            className="bg-white flex flex-col backdrop-blur-md items-center justify-center h-full px-12 text-center">
            <h1 className="font-bold text-2xl text-black">Create Account</h1>
            
            <span className="text-xs">or use your email for registration</span>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={registerForm.fullName}
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
             <input
              type="text"
              name="username"
              placeholder="username"
              value={registerForm.username}
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={registerForm.email}
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={registerForm.password}
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
            <label htmlFor="avatar" className="text-black">Choose Avatar</label>
             <input
              type="file"
              name="avatar"
              placeholder="Password"
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-gray-200"
              required
            />
             <label htmlFor="coverImage" className="text-black"> Choose CoverImage</label>
             <input
              type="file"
              name="coverImage"
              onChange={(e) => handleChange(e, "signup")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-gray-200"
              required
            />
            <button
              type="submit"
              className="mt-4 px-8 py-2 rounded-full bg-pink-600 text-white font-bold uppercase text-sm">
              Sign Up
            </button>
            {message && (
        <p className="mt-4 text-center text-sm text-red-500">{message}</p>
      )}

          </form>
        </div>

        {/* login */}
        <div
          className={`absolute top-0 h-full transition-all duration-700 left-0 w-1/2 ${
            isRightPanel
              ? "translate-x-full opacity-0 z-10"
              : "opacity-100 z-20"
          }`}
        >
          <form
            onSubmit={handlelogin}
            className="bg-white flex flex-col items-center justify-center h-full px-12 text-center">
            <h1 className="font-bold text-2xl text-black">Login</h1>
            
            <span className="text-xs">or use your account</span>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) => handleChange(e, "signin")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) => handleChange(e, "signin")}
              className="bg-gray-200 px-4 py-2 my-2 w-full rounded text-black"
              required
            />
           <NavLink to="/" className="w-full flex justify-center">
              
            <button
              type="submit"
              className="mt-4 px-8 py-2 rounded-full bg-pink-600 text-white font-bold uppercase text-sm"
            >
              Login
            </button>
           </NavLink>
            {message && (
        <p className="mt-4 text-center text-sm text-red-500">{message}</p>
      )}
          </form>
        </div>

        {/* Overlay */}
        <div
          className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-700 z-30 ${
            isRightPanel ? "-translate-x-full" : "translate-x-0"
          }`}
        >
          <div
            className={`bg-gradient-to-r from-indigo-500 to-indigo-900 text-white relative left-[-100%] h-full w-[200%] transition-transform duration-700 ${
              isRightPanel ? "translate-x-1/2" : "translate-x-0"
            }`}
          >
            {/* Left Panel */}
            <div className="absolute backdrop-blur-md flex flex-col items-center justify-center px-10 text-center top-0 h-full w-1/2">
              <h1 className="font-bold text-2xl">Welcome Back!</h1>
              <p className="text-sm my-4">
                If you already have an account !
              </p>
              <button
                type="button"
                className="mt-2 px-8 py-2 rounded-full border text-white font-bold uppercase text-sm"
                onClick={() => setIsRightPanel(false)}
              >
                Sign In
              </button>
            </div>

            {/* Right Panel */}
            <div className="absolute flex flex-col items-center justify-center px-10 text-center top-0 h-full w-1/2 right-0">
              <h1 className="font-bold text-2xl">Hello, Friend!</h1>
              <p className="text-sm my-4">
                if you don't have an account
              </p>
              <button
                type="button"
                className="mt-2 px-8 py-2 rounded-full border text-white font-bold uppercase text-sm"
                onClick={() => setIsRightPanel(true)}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      
   
   </>
  );
}
