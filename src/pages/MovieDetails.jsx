import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [trailerUrl, setTrailerUrl] = useState('');
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(() => {
    const saved = localStorage.getItem(`comments-${id}`);
    return saved ? JSON.parse(saved) : [];
  });

  const watchTime = useRef(0);
  const intervalRef = useRef(null);

  // Fetch movie and trailer
  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/${id}?api_key=${import.meta.env.VITE_TMDB_API_KEY}`
        );
        const data = await res.json();
        setMovie(data);
      } catch (err) {
        console.error('Failed to fetch movie:', err);
      }
    };

    const fetchTrailer = async () => {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${import.meta.env.VITE_TMDB_API_KEY}`
        );
        const data = await res.json();
        const trailer = data.results?.find(
          (v) => v.type === 'Trailer' && v.site === 'YouTube'
        );
        if (trailer) {
          setTrailerUrl(`https://www.youtube.com/embed/${trailer.key}`);
        }
      } catch (err) {
        console.error('Failed to fetch trailer:', err);
      }
    };

    fetchMovie();
    fetchTrailer();
  }, [id]);

  // ⏱ Track watch time
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      watchTime.current += 5;
    }, 5000);

    const handleBeforeUnload = () => saveProgress();

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(intervalRef.current);
      saveProgress();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // 💾 Save progress
  const saveProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !movie) return;

      await axios.post(
        'http://127.0.0.1:8000/api/progress/',
        {
          movie_id: movie.id,
          movie_title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date || '',
          progress: watchTime.current || 5,
          duration: 600, // fixed for now
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (err) {
      console.error('Failed to save watch progress:', err);
    }
  };

  // 💬 Submit comment
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      const newComments = [...comments, comment];
      setComments(newComments);
      setComment('');
      localStorage.setItem(`comments-${id}`, JSON.stringify(newComments));
    }
  };

  if (!movie) return <div className="text-white p-6">Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      {/* Back button */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-white px-4 py-2 rounded hover:bg-red-700 bg-red-600"
        >
          ❌ Back
        </button>
      </div>

      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>

        {/* 🟨 Watch progress badge */}
        {watchTime.current > 0 && (
          <p className="mb-3 text-yellow-400 font-semibold text-sm">
            You've already watched ~{Math.floor((watchTime.current / 600) * 100)}%
          </p>
        )}

        {/* Layout */}
        <div className="flex flex-col md:flex-row gap-6 mb-6">
          {/* Poster */}
          <img
            src={
              movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : '/fallback.jpg'
            }
            alt={movie.title}
            className="w-full md:w-1/3 rounded-lg shadow"
          />

          {/* Info */}
          <div className="flex-1">
            <p className="text-gray-300 mb-2">{movie.overview}</p>
            <p>
              <span className="font-semibold">Release Date:</span> {movie.release_date}
            </p>
            <p>
              <span className="font-semibold">Rating:</span> {movie.vote_average}
            </p>
            <p>
              <span className="font-semibold">Genres:</span>{' '}
              {movie.genres?.map((g) => g.name).join(', ')}
            </p>
          </div>
        </div>

        {/* Trailer */}
        {trailerUrl ? (
          <div className="aspect-w-16 aspect-h-9 mb-6">
            <iframe
              src={trailerUrl}
              title="Trailer"
              allowFullScreen
              className="w-full h-64 md:h-96 rounded"
            />
          </div>
        ) : (
          <p className="text-gray-400 mb-4">Trailer not available.</p>
        )}

        {/* Comments */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-2">Comments</h2>

          <form
            onSubmit={handleCommentSubmit}
            className="flex flex-col md:flex-row gap-4 mb-4"
          >
            <input
              type="text"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="flex-1 px-4 py-2 rounded bg-gray-800 text-white border border-gray-600"
            />
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-bold"
            >
              Post
            </button>
          </form>

          <ul className="space-y-2">
            {comments.map((c, index) => (
              <li key={index} className="bg-gray-800 p-3 rounded text-sm">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
