// src/components/GoogleSignupButton.jsx
import { FcGoogle } from 'react-icons/fc';

const GoogleSignupButton = () => {
  const handleGoogleSignup = () => {
    window.location.href = 'http://127.0.0.1:8000/api/auth/social/login/google/';
  };

  return (
    <button
      onClick={handleGoogleSignup}
      className="w-full flex items-center justify-center bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-100 border border-gray-300"
    >
      <FcGoogle className="mr-2 text-xl" />
      Sign Up with Google
    </button>
  );
};

export default GoogleSignupButton;
