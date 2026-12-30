// AxiosInterceptorProvider.tsx - Registra interceptor antes de renderizar children
import { useLayoutEffect, useRef } from "react";
import { authClient } from "../auth/authClient";
import { api } from "./axios";

export function AxiosInterceptorProvider({ children }: { children: React.ReactNode }) {
  const interceptorsRef = useRef<{ request: number; response: number } | null>(null);

  // useLayoutEffect se ejecuta sincrónicamente ANTES del paint, garantizando que
  // el interceptor esté registrado antes de que cualquier child pueda disparar un fetch.
  useLayoutEffect(() => {
    // Si ya tenemos interceptores registrados, no los volvemos a registrar
    if (interceptorsRef.current) return;

    const requestInterceptor = api.interceptors.request.use(
      async (config) => {
        if (authClient.token) {
          try {
            // Renueva si expira en menos de 30 segundos
            await authClient.refresh(30);
            config.headers.Authorization = `Bearer ${authClient.token}`;
          } catch (error) {
            console.error("Error renovando token:", error);
            void authClient.login();
            return Promise.reject(error);
          }
        } else if (!authClient.authenticated) {
          // Si no está autenticado, redirige
          void authClient.login();
          return Promise.reject(new Error("No autenticado"));
        }

        return config;
      },
      (error) => Promise.reject(error),
    );

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry && authClient.authenticated) {
          originalRequest._retry = true;

          try {
            // Fuerza renovación
            await authClient.refresh();

            if (authClient.token) {
              originalRequest.headers.Authorization = `Bearer ${authClient.token}`;
              return api(originalRequest);
            }
          } catch (refreshError) {
            console.error("Error renovando token después de 401:", refreshError);
            void authClient.login();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );

    interceptorsRef.current = { request: requestInterceptor, response: responseInterceptor };

    return () => {
      if (interceptorsRef.current) {
        api.interceptors.request.eject(interceptorsRef.current.request);
        api.interceptors.response.eject(interceptorsRef.current.response);
        interceptorsRef.current = null;
      }
    };
  }, []);

  return <>{children}</>;
}
