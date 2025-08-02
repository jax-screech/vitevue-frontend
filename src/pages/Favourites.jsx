import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Favourites = () => {
  const [favourites, setFavourites] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('favorites')) || []
      setFavourites(stored)
    } catch {
      setFavourites([])
    }
  }, [])

  const removeFromFavourites = (id) => {
    const updated = favourites.filter((movie) => movie.id !== id)
    setFavourites(updated)
    localStorage.setItem('favorites', JSON.stringify(updated))
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Your Favourite Movies</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white"
        >
          Back to Dashboard
        </button>
      </div>

      {favourites.length === 0 ? (
        <p className="text-gray-400">You have no favourite movies yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {favourites.map((movie) => (
            <div
              key={movie.id}
              className="bg-zinc-800 rounded shadow overflow-hidden relative group"
              onClick={() => navigate(`/movie/${movie.id}`)}
            >
              {/* Poster */}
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

              <div className="p-3">
                <h2 className="font-semibold truncate">{movie.title}</h2>
                <p className="text-gray-400 text-sm">{movie.release_date}</p>
              </div>

              {/* Remove Favorite Button */}
              <button
                className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white px-2 py-1 text-xs rounded"
                onClick={(e) => {
                  e.stopPropagation()
                  removeFromFavourites(movie.id)
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Favourites
