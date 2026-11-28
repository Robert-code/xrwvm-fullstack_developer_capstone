import React from "react";
import "../assets/style.css";
import "../assets/bootstrap.min.css";

const Header = () => {
  const username = sessionStorage.getItem("username");

  const logout = async () => {
    try {
      await fetch("/djangoapp/logout", {
        method: "GET",
        credentials: "same-origin"
      });
    } finally {
      sessionStorage.removeItem("username");
      sessionStorage.removeItem("firstname");
      sessionStorage.removeItem("lastname");
      window.location.href = "/";
    }
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-light"
      style={{ backgroundColor: "darkturquoise", minHeight: "80px" }}
    >
      <div className="container-fluid">
        <a className="navbar-brand fw-bold" href="/">
          Dealerships
        </a>

        <div className="navbar-nav me-auto">
          <a className="nav-link" href="/">Home</a>
          <a className="nav-link" href="/dealers">View Dealerships</a>
          <a className="nav-link" href="/about">About Us</a>
          <a className="nav-link" href="/contact">Contact Us</a>
        </div>

        <div className="d-flex align-items-center gap-3">
          {username ? (
            <>
              <span className="fw-bold">{username}</span>
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={logout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a className="btn btn-outline-dark" href="/login/">
                Login
              </a>
              <a className="btn btn-dark" href="/register/">
                Register
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;
