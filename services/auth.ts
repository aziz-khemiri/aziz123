import { mainApi } from './api';

// Login
export const loginUser = async (email: string, password: string) => {
  try {
    const response = await mainApi.post('/login', { email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

// Register
export const registerUser = async (userData: any) => {
  try {
    const response = await mainApi.post('/register', userData);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Registration failed');
  }
};

// Request password reset
export const requestPasswordReset = async (email: string) => {
  try {
    const response = await mainApi.post('/forgot-password', { email });
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to request password reset'
    );
  }
};

// Get user profile
export const getProfile = async (token: string) => {
  try {
    const response = await mainApi.get('/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Failed to get profile');
  }
};

// Update profile
export const updateProfile = async (token: string, userData: any) => {
  try {
    const response = await mainApi.put('/profile', userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to update profile'
    );
  }
};

// Upload profile image
export const uploadProfileImage = async (token: string, imageUri: string) => {
  try {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('profileImage', {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    const response = await mainApi.post('/profile/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Failed to upload image');
  }
};

// Logout
export const logoutUser = async (token: string) => {
  try {
    const response = await mainApi.post(
      '/logout',
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Logout failed');
  }
};
