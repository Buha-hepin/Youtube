import React, {useEffect, useState} from "react";

const API_URL = "http://localhost:8000/api/v1/users/Setting";

function Setting() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchUser = async () => {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("Token") || localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }

        if (!res.ok) throw new Error(data?.message || `Server ${res.status}`);

        // ApiResponse from backend: { statusCode, data: <user>, message }
        const u = data?.data || data?.user || data;
        if (!cancelled) setUser(u);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch user details");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

  if (!user) return <div className="flex justify-center items-center h-screen">No user data</div>;

  return (
    <div className="h-screen w-screen">
      <div className="w-[100%-25%] md:ml-56 ml-0 mt-24 flex justify-center items-center">
        <div className=" w-2/3 rounded-2xl bg-neutral-800 overflow-hidden">

          {/* Cover Image */}
          <div
            className="h-48 w-full bg-neutral-900 bg-center bg-cover"
            style={{ backgroundImage: `url(${user.coverImage || '/cover-default.jpg'})` }}
          />

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 px-6 md:px-12 py-6">
            {/* Profile Image */}
            <div className="flex-shrink-0 -mt-24">
              <img
                src={user.avatar || '/profile.jpg'}
                alt="avatar"
                className="w-40 h-40 rounded-3xl bg-neutral-900 border-4 border-neutral-800 object-cover"
              />
            </div>

            {/* Channel Details */}
            <div className="flex-1 text-white">
              <p className="text-3xl font-semibold">UserName :- {user.username || "-"}</p>
              <p className="text-lg text-gray-300 mt-2">Email :- {user.email || "-"}</p>
              <p className="text-lg text-gray-300 mt-1">FullName :- {user.fullName || "-"}</p>
              <p className="text-sm text-gray-400 mt-2">Joined: {new Date(user.createdAt || Date.now()).toLocaleDateString()}</p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Setting;