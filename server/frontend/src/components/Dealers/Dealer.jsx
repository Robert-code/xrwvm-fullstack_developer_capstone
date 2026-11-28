import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import positive_icon from "../assets/positive.png";
import neutral_icon from "../assets/neutral.png";
import negative_icon from "../assets/negative.png";
import Header from "../Header/Header";

const Dealer = () => {
  const { id } = useParams();
  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isLoggedIn = Boolean(sessionStorage.getItem("username"));

  useEffect(() => {
    let active = true;

    const loadDealerPage = async () => {
      setLoading(true);
      setError("");

      try {
        const [dealerResponse, reviewsResponse] = await Promise.all([
          fetch(`/djangoapp/dealer/${id}`),
          fetch(`/djangoapp/reviews/dealer/${id}`)
        ]);

        if (!dealerResponse.ok || !reviewsResponse.ok) {
          throw new Error("Could not load dealer information.");
        }

        const dealerData = await dealerResponse.json();
        const reviewsData = await reviewsResponse.json();

        if (!Array.isArray(dealerData) || !Array.isArray(reviewsData)) {
          throw new Error("The server returned an unexpected response.");
        }

        if (active) {
          setDealer(dealerData[0] || null);
          setReviews(reviewsData);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load this dealership.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDealerPage();

    return () => {
      active = false;
    };
  }, [id]);

  const sentimentIcon = (sentiment) => {
    if (sentiment === "positive") return positive_icon;
    if (sentiment === "negative") return negative_icon;
    return neutral_icon;
  };

  return (
    <div>
      <Header />
      <main className="container my-4">
        {loading && <p>Loading dealership...</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}

        {!loading && !error && !dealer && (
          <p>Dealership not found.</p>
        )}

        {!loading && !error && dealer && (
          <>
            <div className="mb-4">
              <h1>{dealer.full_name}</h1>
              <p>
                {dealer.city}, {dealer.address}, ZIP {dealer.zip},{" "}
                {dealer.state}
              </p>
              {isLoggedIn && (
                <a
                  className="btn btn-primary"
                  href={`/postreview/${id}`}
                >
                  Post a Review
                </a>
              )}
            </div>

            <h3>Customer Reviews</h3>

            {reviews.length === 0 ? (
              <p>No reviews yet for this dealership.</p>
            ) : (
              <div className="reviews_panel">
                {reviews.map((review) => (
                  <article
                    className="review_panel"
                    key={review._id || review.id}
                  >
                    <img
                      src={sentimentIcon(review.sentiment)}
                      className="emotion_icon"
                      alt={`${review.sentiment || "neutral"} sentiment`}
                    />
                    <div className="review">{review.review}</div>
                    <div className="reviewer">
                      {review.name} · {review.car_make} {review.car_model}{" "}
                      {review.car_year}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Dealer;
