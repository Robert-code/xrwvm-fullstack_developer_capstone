import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";

const PostReview = () => {
  const { id } = useParams();

  const [dealer, setDealer] = useState(null);
  const [review, setReview] = useState("");
  const [selectedCar, setSelectedCar] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [carModels, setCarModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadFormData = async () => {
      try {
        const [dealerResponse, carsResponse] = await Promise.all([
          fetch(`/djangoapp/dealer/${id}`),
          fetch("/djangoapp/get_cars")
        ]);

        if (!dealerResponse.ok || !carsResponse.ok) {
          throw new Error("Could not load the dealer or car catalog.");
        }

        const dealerData = await dealerResponse.json();
        const carsData = await carsResponse.json();

        if (
          !Array.isArray(dealerData) ||
          !Array.isArray(carsData.CarModels)
        ) {
          throw new Error("Unexpected response while loading the form.");
        }

        if (active) {
          setDealer(dealerData[0] || null);
          setCarModels(carsData.CarModels);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load review form.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadFormData();

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!sessionStorage.getItem("username")) {
      window.location.href = "/login/";
      return;
    }

    if (!review.trim() || !selectedCar || !date || !year) {
      setError("Please complete every field before submitting.");
      return;
    }

    const numericYear = Number(year);
    if (!Number.isInteger(numericYear) || numericYear < 2015 || numericYear > 2023) {
      setError("Car year must be between 2015 and 2023.");
      return;
    }

    const chosenCar = carModels.find(
      (car) => `${car.CarMake}|||${car.CarModel}` === selectedCar
    );

    if (!chosenCar) {
      setError("Please choose a valid car make and model.");
      return;
    }

    const firstName = sessionStorage.getItem("firstname") || "";
    const lastName = sessionStorage.getItem("lastname") || "";
    let customerName = `${firstName} ${lastName}`.trim();

    if (!customerName || customerName === "null null") {
      customerName = sessionStorage.getItem("username") || "Customer";
    }

    const payload = {
      name: customerName,
      dealership: Number(id),
      review: review.trim(),
      purchase: true,
      purchase_date: date,
      car_make: chosenCar.CarMake,
      car_model: chosenCar.CarModel,
      car_year: numericYear
    };

    setSaving(true);

    try {
      const response = await fetch("/djangoapp/add_review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || `Review submission failed (${response.status}).`
        );
      }

      // Django returns HTTP 201 when the review is successfully created.
      window.location.href = `/dealer/${id}`;
    } catch (err) {
      setError(err.message || "Could not submit your review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Header />
      <main className="container my-4">
        {loading && <p>Loading review form...</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}

        {!loading && dealer && (
          <>
            <h1>Review {dealer.full_name}</h1>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="review" className="form-label">
                  Your Review
                </label>
                <textarea
                  id="review"
                  className="form-control"
                  rows="6"
                  value={review}
                  onChange={(event) => setReview(event.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="purchase-date" className="form-label">
                  Purchase Date
                </label>
                <input
                  id="purchase-date"
                  className="form-control"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="car-model" className="form-label">
                  Car Make and Model
                </label>
                <select
                  id="car-model"
                  className="form-select"
                  value={selectedCar}
                  onChange={(event) => setSelectedCar(event.target.value)}
                  required
                >
                  <option value="">Choose a car</option>
                  {carModels.map((car) => (
                    <option
                      key={`${car.CarMake}-${car.CarModel}`}
                      value={`${car.CarMake}|||${car.CarModel}`}
                    >
                      {car.CarMake} {car.CarModel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="car-year" className="form-label">
                  Car Year
                </label>
                <input
                  id="car-year"
                  className="form-control"
                  type="number"
                  min="2015"
                  max="2023"
                  step="1"
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  required
                />
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={saving}
              >
                {saving ? "Submitting..." : "Post Review"}
              </button>
            </form>
          </>
        )}

        {!loading && !dealer && !error && (
          <p>Dealership not found.</p>
        )}
      </main>
    </div>
  );
};

export default PostReview;
