import authStore from '../store/authStore';
import useAuthStore from '../store/authStore';

const useAuth = () => {
  const user = authStore((state) => state.user);
  const token = authStore((state) => state.token);
  const setUser = authStore((state) => state.setUser);
  const setToken = authStore((state) => state.setToken);
  const logout = authStore((state) => state.logout);

  return { user, token, setUser, setToken, logout };
};

export default useAuth;
