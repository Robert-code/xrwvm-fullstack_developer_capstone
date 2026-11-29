# Full-Stack Car Dealership Review Platform

**IBM Full Stack Software Developer Capstone Project**

A full-stack web application for discovering car dealerships, browsing customer reviews, and submitting vehicle feedback with automated sentiment analysis.

## Features

- User registration, login, and logout.
- Browse dealerships and filter by state.
- View dealership details and customer reviews.
- Submit reviews with vehicle make, model, and year.
- Automated positive, negative, and neutral sentiment analysis.
- Car make and model catalog.
- Django administration interface.
- Docker containerization and Kubernetes deployment.

## Technology Stack

- Frontend: React 18, React Router, JavaScript, Bootstrap
- Backend: Python and Django
- Data API: Node.js and Express
- Database: MongoDB and Mongoose
- Sentiment analysis: Flask and NLTK VADER
- Deployment: Docker and Kubernetes
- CI/CD: GitHub Actions
- Static files: WhiteNoise and Gunicorn

## Architecture

React frontend → Django backend → Node.js API → MongoDB

Django also communicates with a Flask sentiment-analysis service using NLTK VADER.

## Local Development

Requirements: Python 3.11, Node.js 18, npm, and MongoDB.

Install Django dependencies using `server/requirements.txt`, Node dependencies using `server/database/package.json`, and frontend dependencies using `server/frontend/package.json`.

Build the React application with `npm run build` from `server/frontend`.

Configure the required environment variables before starting Django:

- `DJANGO_SECRET_KEY`
- `DJANGO_DEBUG`
- `DJANGO_ALLOWED_HOSTS`
- `DJANGO_CSRF_TRUSTED_ORIGINS`
- `NODE_API_URL`
- `SENTIMENT_API_URL`
- `MONGODB_URL`

Never commit credentials, API keys, `.env` files, or local database files.

## Docker and Kubernetes

The repository includes Dockerfiles for the Django, Node.js, and Flask services, together with a Kubernetes deployment example.

Configure your own registry, Kubernetes Secret, domain, and persistent database storage before deploying to another environment.

## Continuous Integration

GitHub Actions validates Django and Node.js syntax and builds the React frontend.

## Future Improvements

- Automated unit and integration tests.
- Production-grade authentication.
- Persistent database storage and backups.
- Permanent HTTPS hosting.
- Monitoring and logging.