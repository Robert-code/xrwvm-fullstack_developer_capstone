
import React from "react";
import { Routes, Route } from "react-router-dom";

import LoginPanel from "./components/Login/Login";
import Register from "./components/Register/Register";

function App() {
  return (
    <Routes>
      {/* User login */}
      <Route
        path="/login"
        element={<LoginPanel />}
      />

      {/* User registration */}
      <Route
        path="/register"
        element={<Register />}
      />
    </Routes>
  );
}

export default App;
