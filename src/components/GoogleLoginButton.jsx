import { GoogleLogin } from '@react-oauth/google'
import axios from 'axios'
import { Navigate, useNavigate } from 'react-router-dom'

const GoogleLoginButton = () => {
  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/auth/social/google/', {
        access_token: credentialResponse.credential,
      })

      // Store token and redirect
      localStorage.setItem('token', res.data.access_token)
      window.location.href = '/dashboard'
    } catch (err) {
      console.error('Google login error:', err)
    }
  }

  const handleError = () => {
    console.log('Google login failed')
  }

  return (
    <div className="mt-4">
      <GoogleLogin
        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        onClick={() => Navigate('/dashboard')}
        onSuccess={handleSuccess}
        onError={handleError}
        useOneTap
      />
    </div>
  )
}

export default GoogleLoginButton
