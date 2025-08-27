import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";

function App() {
  const { loginWithRedirect, logout, user, isAuthenticated } = useAuth0();
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("userId", user.sub); // keep track of user uploads

    const res = await fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.name) setMessage(`✅ Uploaded: ${data.name}`);
    else setMessage(`❌ Upload failed: ${data.error}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-center text-indigo-600 mb-6">
          Resume Uploader
        </h1>

        {!isAuthenticated ? (
          <button
            onClick={() => loginWithRedirect()}
            className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition"
          >
            Login with Auth0
          </button>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-700">👋 Welcome, <span className="font-semibold">{user.name}</span></p>
              <button
                onClick={() =>
                  logout({ logoutParams: { returnTo: window.location.origin } })
                }
                className="text-sm text-red-500 hover:underline"
              >
                Logout
              </button>
            </div>

            <form
              onSubmit={handleUpload}
              className="flex flex-col items-center space-y-4"
            >
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-lg file:border-0
                  file:text-sm file:font-semibold
                  file:bg-indigo-50 file:text-indigo-600
                  hover:file:bg-indigo-100"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium transition"
              >
                Upload Resume
              </button>
            </form>
          </>
        )}

        {message && (
          <p className="mt-6 text-center text-sm font-medium text-gray-700">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
