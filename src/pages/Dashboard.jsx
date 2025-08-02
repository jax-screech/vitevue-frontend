import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  fetchTrendingMovies,
  fetchMoviesBySearch,
  fetchMoviesByGenre,
  fetchGenres,
} from '../api/tmdb';
import defaultAvatar from '../assets/default-avatar.png';

const Dashboard = () => {
  const navigate = useNavigate();

  const [filterOpen, setFilterOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('favorites')) || [];
    } catch {
      return [];
    }
  });

  const [username, setUsername] = useState(localStorage.getItem('username') || 'User');
  const [avatar, setAvatar] = useState(localStorage.getItem('avatar') || '');
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);

  // Fetch profile info
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await axios.get('http://127.0.0.1:8000/api/auth/profile/', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const profile = res.data;
        const avatarUrl = profile.avatar?.startsWith('http')
          ? profile.avatar
          : `http://127.0.0.1:8000${profile.avatar}`;

        setUsername(profile.username || 'User');
        setAvatar(avatarUrl || '');

        localStorage.setItem('username', profile.username || 'User');
        localStorage.setItem('avatar', avatarUrl || '');
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      }
    };

    fetchProfile();
  }, []);

  // Fetch genres
  useEffect(() => {
    const loadGenres = async () => {
      try {
        const genreList = await fetchGenres();
        setGenres(genreList);
      } catch (err) {
        console.error('Error fetching genres:', err);
      }
    };
    loadGenres();
  }, []);

  // Fetch trending movies
  useEffect(() => {
    const loadTrending = async () => {
      try {
        const trending = await fetchTrendingMovies();
        setMovies(trending);
      } catch (err) {
        console.error('Error fetching trending movies:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTrending();
  }, []);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Fetch continue watching
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await axios.get('http://127.0.0.1:8000/api/progress/', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const formatted = res.data.map((entry) => {
          const progress = entry.progress || 0;
          const duration = entry.duration || 600;
          return {
            id: entry.movie_id,
            title: entry.movie_title,
            poster_path: entry.poster_path,
            release_date: entry.release_date || '',
            progress,
            duration,
            percentWatched: Math.round((progress / duration) * 100),
          };
        });

        // Only show movies that are not finished (e.g., < 90%)
        const unfinished = formatted
          .filter((movie) => movie.percentWatched < 90)
          .sort((a, b) => b.progress - a.progress);

        setContinueWatching(unfinished);
      } catch (err) {
        console.error('Error loading progress:', err);
      }
    };
    loadProgress();
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const results = await fetchMoviesBySearch(searchTerm);
      setSearchResults(results);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (movie) => {
    const exists = favorites.find((fav) => fav.id === movie.id);
    if (exists) {
      setFavorites(favorites.filter((fav) => fav.id !== movie.id));
    } else {
      setFavorites([...favorites, movie]);
    }
  };

  const isFavorite = (movieId) => favorites.some((m) => m.id === movieId);

  const DropdownMenu = () => {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef();

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          className="bg-white hover:bg-gray-100 px-4 py-4 rounded-full text-yellow-100 shadow-lg"
          onClick={() => setOpen((prev) => !prev)}
        >
          👤
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-40 bg-zinc-800 border border-gray-600 rounded shadow-lg z-50">
            <button
              onClick={() => {
                navigate('/favorites');
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2 hover:bg-yellow-700 text-white bg-yellow-800"
            >
              Favorites
            </button>
            <button
              onClick={() => {
                navigate('/profile');
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-white"
            >
              Profile
            </button>
            <button
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                navigate('/');
                setOpen(false);
              }}
              className="bg-red-800 w-full text-left px-4 py-2 hover:bg-red-600 text-white"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleGenreChange = async (e) => {
    const selected = Array.from(e.target.selectedOptions).map((opt) => opt.value);
    setSelectedGenres(selected);

    if (selected.length > 0) {
      setLoading(true);
      try {
        const genreQuery = selected.join(',');
        const filtered = await fetchMoviesByGenre(genreQuery);
        setSearchResults(filtered);
      } catch (err) {
        console.error('Genre filter error:', err);
      } finally {
        setLoading(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const renderMovies = (list, title, showProgress = false) => (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {list.length === 0 ? (
        <p className="text-gray-500">No movies found.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {list.map((movie) => {
            const percentWatched = movie.percentWatched ?? Math.round((movie.progress / movie.duration) * 100);

            return (
              <div
                key={movie.id}
                className="bg-zinc-800 rounded shadow hover:shadow-lg cursor-pointer overflow-hidden relative group"
                onClick={() =>
                  navigate(`/movie/${movie.id}`, {
                    state: { resumeFrom: movie.progress || 0 },
                  })
                }
              >
                {/* Favorite Star */}
                <button
                  className="absolute top-2 right-2 z-10 text-yellow-400 hover:scale-110 transition-transform"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(movie);
                  }}
                >
                  {isFavorite(movie.id) ? '★' : '☆'}
                </button>

                {/* Poster Image */}
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-72 object-cover"
                  />
                ) : (
                  <div className="w-full h-72 bg-gray-700 flex items-center justify-center text-sm">
                    No Image
                  </div>
                )}

                {/* Percentage Badge */}
                {showProgress && (
                  <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                    {percentWatched}% watched
                  </span>
                )}

                {/* Info */}
                <div className="p-3">
                  <h2 className="font-semibold truncate">{movie.title}</h2>
                  <p className="text-gray-400 text-sm">{movie.release_date}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const displayedMovies = searchResults.length > 0 ? searchResults : movies;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/80 to-transparent">
        <div
          className="flex items-center space-x-4 cursor-pointer"
          onClick={() => navigate('/profile')}
        >
          <img
            src={avatar || defaultAvatar}
            onError={(e) => (e.target.src = defaultAvatar)}
            alt="User Avatar"
            className="h-10 w-10 rounded-full border-2 border-red-500 object-cover"
          />
          <h1 className="text-2xl font-bold text-red-500">Welcome, {username}!</h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex items-center bg-zinc-800 rounded px-3">
            <input
              type="text"
              placeholder="Search movies..."
              className="bg-transparent outline-none py-1 px-2 text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              className="ml-2 bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-white"
              onClick={handleSearch}
            >
              Search
            </button>
            {searchTerm && (
              <button
                className="ml-2 bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded text-white"
                onClick={() => {
                  setSearchTerm('');
                  setSearchResults([]);
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Genre Filter */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setFilterOpen((prev) => !prev)}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white font-semibold"
            >
              Filters
            </button>
            {filterOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-zinc-800 border border-gray-600 rounded shadow-lg z-50 p-4">
                <label className="block text-sm text-white mb-2">Genres:</label>
                <select
                  multiple
                  value={selectedGenres}
                  onChange={handleGenreChange}
                  className="w-full h-32 bg-zinc-700 text-white border border-gray-500 rounded px-2 py-1"
                >
                  {genres.map((genre) => (
                    <option key={genre.id} value={genre.id}>
                      {genre.name}
                    </option>
                  ))}
                </select>
                {selectedGenres.length > 0 && (
                  <button
                    onClick={() => {
                      setSelectedGenres([]);
                      setSearchResults([]);
                    }}
                    className="mt-3 bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded text-white w-full"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            )}
          </div>

          <DropdownMenu />
        </div>
      </header>

      {/* Main Movie Grid */}
      {renderMovies(
        displayedMovies,
        searchTerm
          ? `Search: ${searchTerm}`
          : selectedGenres.length
          ? 'Filtered by Genre'
          : '🔥 Trending Now'
      )}
      <footer className='text-center text-white bg-black py-6 mt-10 border-t border-gray-700'>
        &copy; 2023 Movie Recommendation App | All rights reserved.
      </footer>
    </div>
  );
};

export default Dashboard;
