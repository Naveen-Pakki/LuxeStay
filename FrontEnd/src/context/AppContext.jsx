import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ADMIN_TOKEN_KEY,
  CUSTOMER_TOKEN_KEY,
  authApi,
  getApiErrorMessage,
  userApi,
} from '../services/api';
import { addDaysISO, getTodayISO } from '../utils/pricing';
import api from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const today = getTodayISO();

  const [customer, setCustomer] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [searchCriteria, setSearchCriteria] = useState({
    checkIn: addDaysISO(today, 1),
    checkOut: addDaysISO(today, 3),
    guests: 2,
  });

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Hydrate authenticated sessions from backend on reload (never trusting unverified local data)
  useEffect(() => {
    let active = true;
    async function hydrate() {
      const custToken = localStorage.getItem(CUSTOMER_TOKEN_KEY);
      const admToken = localStorage.getItem(ADMIN_TOKEN_KEY);

      const tasks = [];
      if (custToken) {
        tasks.push(
          userApi
            .getProfile()
            .then((res) => {
              if (active && res.data.role === 'CUSTOMER') {
                setCustomer(res.data);
              } else {
                localStorage.removeItem(CUSTOMER_TOKEN_KEY);
              }
            })
            .catch(() => localStorage.removeItem(CUSTOMER_TOKEN_KEY))
        );
      }
      if (admToken) {
        tasks.push(
          api
            .get('/users/me', { authScope: 'admin' })
            .then((res) => {
              if (active && res.data.role === 'ADMIN') {
                setAdminUser(res.data);
              } else {
                localStorage.removeItem(ADMIN_TOKEN_KEY);
              }
            })
            .catch(() => localStorage.removeItem(ADMIN_TOKEN_KEY))
        );
      }

      await Promise.allSettled(tasks);
      if (active) setAuthLoading(false);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Customer Auth Actions
  const registerCustomer = async (payload) => {
    try {
      const res = await authApi.register(payload);
      localStorage.setItem(CUSTOMER_TOKEN_KEY, res.data.token);
      setCustomer(res.data.user);
      addToast(`Welcome to LuxeStay, ${res.data.user.fullName}!`, 'success');
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Registration failed.') };
    }
  };

  const loginCustomer = async (email, password) => {
    try {
      const res = await authApi.loginCustomer({ email, password });
      localStorage.setItem(CUSTOMER_TOKEN_KEY, res.data.token);
      setCustomer(res.data.user);
      addToast(`Welcome back, ${res.data.user.fullName}.`, 'success');
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Invalid email or password.') };
    }
  };

  const logoutCustomer = () => {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setCustomer(null);
    addToast('Signed out successfully.', 'info');
  };

  const refreshCustomerProfile = async () => {
    const res = await userApi.getProfile();
    setCustomer(res.data);
    return res.data;
  };

  // Admin Auth Actions
  const loginAdmin = async (email, password) => {
    try {
      const res = await authApi.loginAdmin({ email, password });
      localStorage.setItem(ADMIN_TOKEN_KEY, res.data.token);
      setAdminUser(res.data.user);
      addToast('Signed in to LuxeStay Admin Portal.', 'success');
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Admin sign in failed.') };
    }
  };

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminUser(null);
    addToast('Signed out of Admin Portal.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser: customer,
        setCurrentUser: setCustomer,
        adminUser,
        isAdminAuthenticated: Boolean(adminUser),
        authLoading,
        searchCriteria,
        setSearchCriteria,
        toasts,
        addToast,
        dismissToast,
        registerCustomer,
        loginCustomer,
        logoutCustomer,
        refreshCustomerProfile,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
