import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchTrendingMovies } from '../api/tmdb'
import background from '../assets/vitevuebg.jpeg'
import logo from '../assets/vitevuue.webp'
import Footer from '../components/Footer'

const Landing = () => {
  const navigate = useNavigate()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [trailerUrl, setTrailerUrl] = useState('')

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const trending = await fetchTrendingMovies()
        setMovies(trending)
      } catch (err) {
        console.error('Failed to fetch movies:', err)
      } finally {
        setLoading(false)
      }
    }
    loadMovies()
  }, [])

  useEffect(() => {
    const fetchTrailer = async () => {
      if (!selectedMovie) return
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/${selectedMovie.id}/videos?api_key=${import.meta.env.VITE_TMDB_API_KEY}`
        )
        const data = await res.json()
        const trailer = data.results?.find(
          (v) => v.type === 'Trailer' && v.site === 'YouTube'
        )
        setTrailerUrl(trailer ? `https://www.youtube.com/embed/${trailer.key}` : '')
      } catch {
        setTrailerUrl('')
      }
    }
    fetchTrailer()
  }, [selectedMovie])

  return (
    <div
      className="min-h-screen bg-cover bg-center text-white"
      style={{
        backgroundImage: `linear-gradient(to top, rgba(20,20,20,0.95) 0%, rgba(20,20,20,0.7) 60%, rgba(20,20,20,0.3) 100%), url(${background})`,
      }}
    >
      <header className="flex justify-between items-center px-12 py-6 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center space-x-4">
          <img src={logo} alt="ViteVue Logo" className="h-10 w-10 rounded-full shadow-lg border-2 border-red-600" />
          <span className="text-4xl font-black tracking-tight text-red-600">ViteVue</span>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded font-bold text-white shadow"
        >
          Sign In
        </button>
      </header>

      <section className="flex flex-col items-start justify-center px-12 py-24 min-h-[40vh] max-w-5xl mx-auto w-full">
        <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">Unlimited movies, TV shows, and more.</h1>
        <h2 className="text-2xl font-semibold mb-6">Watch anywhere. Cancel anytime.</h2>
        <form
          className='flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full'
          onSubmit={(e) => {
            e.preventDefault()
            navigate('/register')
          }}
        >
          <input
            type="email"
            placeholder="Enter your email"
            className="px-8 py-4 rounded-lg bg-white text-black border border-gray-600 focus:outline-none focus:border-red-500 flex-1 min-w-[300px] w-full sm:w-2/3"
            required
          />
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 px-8 py-4 rounded text-xl font-bold text-white shadow"
          >
            Get Started
          </button>
        </form>
      </section>

      <main className="px-12 py-10">
        <h2 className="text-2xl font-bold mb-6">Trending Now</h2>
        {loading ? (
          <div className="text-center text-gray-400">Loading...</div>
        ) : Array.isArray(movies) && movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-6">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="bg-zinc-900 rounded-lg shadow-lg overflow-hidden hover:scale-105 transition-transform cursor-pointer border-2 border-transparent hover:border-red-600 relative"
                onClick={() => setSelectedMovie(movie)}
              >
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
                  <h3 className="text-base font-semibold truncate">{movie.title}</h3>
                  <p className="text-sm text-gray-400">{movie.release_date}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No movies available.</p>
        )}
      </main>

      {/* Trailer Modal */}
      {selectedMovie && trailerUrl && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-zinc-900 rounded-lg p-6 max-w-xl w-full relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-white text-2xl"
              onClick={() => {
                setSelectedMovie(null)
                setTrailerUrl('')
              }}
            >
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">{selectedMovie.title} Trailer</h2>
            <iframe
              src={trailerUrl}
              title="Trailer"
              allowFullScreen
              className="w-full h-64 rounded"
            />
            <p className='mt-2 text-sm ml-35 text-gray-400'>
            Enjoying the sneak peek? {''}
            <button className='text-red-500 hover:underline'
              onClick={() => {
                navigate('/register')
              }}>
              Sign up now
            </button>

          </p>
          </div>
        </div>
      )}

      < Footer />
      
    </div>
  )
}

export default Landing
