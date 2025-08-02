// src/api/progress.js

import axios from 'axios';

const API = 'http://127.0.0.1:8000/api/progress/';

// Get fresh token dynamically on every call
const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`
});

export const fetchProgress = async () => {
  const res = await axios.get(API, {
    headers: getAuthHeaders()
  });
  return res.data;
};

export const saveProgress = async (progressData) => {
  return axios.post(API, progressData, {
    headers: getAuthHeaders()
  });
};
