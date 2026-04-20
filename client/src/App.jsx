import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/login";
import Admin from "./pages/Admin";
import Emp from "./pages/Emp";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const data = localStorage.getItem("user");
      if (data) setUser(JSON.parse(data));
    } catch {
      setUser(null);
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={
            !user ? <Login setUser={setUser} /> :
              user.name.toLowerCase() === "admin"
                ? <Navigate to="/admin" />
                : <Navigate to="/employee" />
          }
        />

        <Route
          path="/admin"
          element={
            user && user.name.toLowerCase() === "admin"
              ? <Admin setUser={setUser} />
              : <Navigate to="/" />
          }
        />

        <Route
          path="/employee"
          element={
            user && user.name.toLowerCase() !== "admin"
              ? <Emp setUser={setUser} />
              : <Navigate to="/" />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;