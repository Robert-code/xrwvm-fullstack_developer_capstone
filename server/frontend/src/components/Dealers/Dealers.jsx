import React, { useEffect, useState } from "react";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";
import review_icon from "../assets/reviewicon.png";

const Dealers = () => {
  const [dealersList, setDealersList] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isLoggedIn = Boolean(sessionStorage.getItem("username"));

  const getDealers = async (state = "") => {
    setLoading(true);
    setError("");

    try {
      const url = state
        ? `/djangoapp/get_dealers/${encodeURIComponent(state)}`
        : "/djangoapp/get_dealers";

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Dealership request failed (${response.status})`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Unexpected dealership API response");
      }

      setDealersList(data);

      if (!state) {
        const availableStates = [...new Set(data.map((dealer) => dealer.state))]
          .filter(Boolean)
          .sort();
        setStates(availableStates);
      }
    } catch (err) {
      setError(err.message || "Could not load dealerships.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDealers();
  }, []);

  const handleStateChange = (event) => {
    const state = event.target.value;
    setSelectedState(state);
    getDealers(state === "All" ? "" : state);
  };

  return (
    <div>
      <Header />
      <main className="container my-4">
        <h2>Available Dealerships</h2>

        <div className="mb-3">
          <label htmlFor="state-filter" className="form-label">
            Filter by state
          </label>
          <select
            id="state-filter"
            className="form-select"
            value={selectedState}
            onChange={handleStateChange}
          >
            <option value="">All States</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        {loading && <p>Loading dealerships...</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}

        {!loading && !error && (
          <div className="table-responsive">
            <table className="table table-striped table-bordered">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Dealer Name</th>
                  <th>City</th>
                  <th>Address</th>
                  <th>ZIP</th>
                  <th>State</th>
                  {isLoggedIn && <th>Review Dealer</th>}
                </tr>
              </thead>
              <tbody>
                {dealersList.map((dealer) => (
                  <tr key={dealer._id || dealer.id}>
                    <td>{dealer.id}</td>
                    <td>
                      <a href={`/dealer/${dealer.id}`}>
                        {dealer.full_name}
                      </a>
                    </td>
                    <td>{dealer.city}</td>
                    <td>{dealer.address}</td>
                    <td>{dealer.zip}</td>
                    <td>{dealer.state}</td>
                    {isLoggedIn && (
                      <td>
                        <a href={`/postreview/${dealer.id}`}>
                          <img
                            src={review_icon}
                            className="review_icon"
                            alt={`Post a review for ${dealer.full_name}`}
                          />
                        </a>
                      </td>
                    )}
                  </tr>
                ))}
                {dealersList.length === 0 && (
                  <tr>
                    <td colSpan={isLoggedIn ? 7 : 6}>
                      No dealerships found for this state.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dealers;
