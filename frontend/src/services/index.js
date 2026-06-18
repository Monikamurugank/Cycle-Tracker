import API from './api';

export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/auth/profile');

// Cycles
export const getCycles = () => API.get('/cycles');
export const createCycle = (data) => API.post('/cycles', data);
export const updateCycle = (id, data) => API.put(`/cycles/${id}`, data);
export const deleteCycle = (id) => API.delete(`/cycles/${id}`);

// Moods
export const getMoods = () => API.get('/moods');
export const createMood = (data) => API.post('/moods', data);
export const updateMood = (id, data) => API.put(`/moods/${id}`, data);
export const deleteMood = (id) => API.delete(`/moods/${id}`);
