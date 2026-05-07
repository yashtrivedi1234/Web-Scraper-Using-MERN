import api from './client.js';

export const fetchStories = async ({ page = 1, limit = 10 } = {}) => {
  const { data } = await api.get('/stories', { params: { page, limit } });
  return data;
};

export const fetchStory = async (id) => {
  const { data } = await api.get(`/stories/${id}`);
  return data;
};

export const toggleBookmark = async (id) => {
  const { data } = await api.post(`/stories/${id}/bookmark`);
  return data;
};

export const fetchBookmarks = async () => {
  const { data } = await api.get('/stories/bookmarks');
  return data;
};

export const refreshStories = async ({ url, limit } = {}) => {
  const { data } = await api.post('/stories/refresh', {
    ...(url ? { url } : {}),
    ...(limit ? { limit } : {}),
  });
  return data;
};
