// src/api/tmdb.js
const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'

// Fetch trending movies
export const fetchTrendingMovies = async () => {
  const res = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`)
  const data = await res.json()
  return data.results
}

// Search movies by query
export const fetchMoviesBySearch = async (query) => {
  const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`)
  const data = await res.json()
  return data.results
}

// Fetch genres
export const fetchGenres = async () => {
  const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`)
  const data = await res.json()
  return data.genres
}

// Fetch movies by genre
export const fetchMoviesByGenre = async (genreId) => {
  const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}`)
  const data = await res.json()
  return data.results
}

// Fetch movie details (optional for full movie page)
export const fetchMovieDetails = async (movieId) => {
  const res = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`)
  return res.json()
}

// Fetch trailer video (YouTube key)
export const fetchMovieTrailer = async (movieId) => {
  const res = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`)
  const data = await res.json()
  const trailer = data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube')
  return trailer ? trailer.key : null
}

export const fetchProgress = async () => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('No token found');

  const res = await axios.get('http://127.0.0.1:8000/api/progress/', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data;
};
