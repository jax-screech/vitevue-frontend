// src/components/Footer.jsx
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaLinkedinIn } from 'react-icons/fa';
import logo from '../assets/vitevuue.webp';

const Footer = () => {
  return (
    <footer className="bg-black text-gray-300 py-12 px-6 mt-20">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-10">

        {/* Logo + Description */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <img src={logo} alt="ViteVue" className="h-10 w-10 rounded-full border border-red-500" />
            <h2 className="text-2xl font-bold text-red-500">ViteVue</h2>
          </div>
          <p className="text-sm text-gray-400">
            ViteVue brings you the best movie streaming experience — fast, modern, and built with love.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/" className="hover:text-red-500">Home</a></li>
            <li><a href="/register" className="hover:text-red-500">Sign Up</a></li>
            <li><a href="/login" className="hover:text-red-500">Login</a></li>
          </ul>
        </div>

        {/* Social Links */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Follow Us</h3>
          <div className="flex space-x-4 text-xl">
            <a href="https://facebook.com"><FaFacebook className="hover:text-blue-500" /></a>
            <a href="https://twitter.com"><FaTwitter className="hover:text-sky-400" /></a>
            <a href="https://instgram.com"><FaInstagram className="hover:text-pink-400" /></a>
            <a href="https://youtube.com"><FaYoutube className="hover:text-red-600" /></a>
            <a href="https://LinkedIn.com"><FaLinkedinIn className="hover:text-blue-600" /></a>
          </div>
        </div>

        {/* Newsletter (Optional) */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Stay Updated</h3>
          <form className="space-y-3">
            <input
              type="email"
              placeholder="Your email"
              className="w-full px-4 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 py-2 rounded text-white text-sm font-semibold"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <hr className="my-8 border-gray-700" />

      <p className="text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} ViteVue. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
