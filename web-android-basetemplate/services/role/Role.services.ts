import api from '../api/api.service';

export const getRoles = async () => {
  const res = await api.get('/roles');
  return res?.data?.data ?? res?.data ?? res;
};
