import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import background from '../assets/vitevuebg.jpeg'
import logo from '../assets/vitevuue.webp'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/auth/forgot-password/', { email })
      setMessage(res.data.message)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.')
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-900 text-white px-4"
      style={{
        backgroundImage: `url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Header with logo on the left */}
      <header className='flex justify-between items-center px-12 py-6 bg-gradient-to-b from-black/80 to-transparent w-full fixed top-0 z-10'>
        <div className="flex items-center space-x-4 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <img src={logo} alt="ViteVue Logo" className="h-10 w-10 rounded-full shadow-lg border-2 border-red-600" />
          <span className="text-4xl font-black tracking-tight text-red-600">ViteVue</span>
        </div>
      </header>

      <div className="bg-zinc-800 p-8 rounded-lg w-full max-w-md mt-32">
        <h2 className="text-2xl font-bold mb-4 text-center text-red-500">Forgot Password</h2>
        {message && <p className="text-green-400 text-sm mb-4">{message}</p>}
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label className="block text-sm mb-1">Email</label>
          <input
            type="email"
            className="w-full px-4 py-2 rounded bg-gray-700 border border-gray-600 mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 py-2 rounded text-white font-bold"
          >
            Send Reset Link
          </button>
        </form>

        <div className='text-sm text-gray-400 mt-4 text-center'>
          <p>Remembered your password?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-blue-400 hover:underline"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
