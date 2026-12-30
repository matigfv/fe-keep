import { StrictMode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import App from "./App";
import { authClient } from "./auth/authClient";
import { AuthProvider } from "./auth/AuthProvider";
import Forbidden from "./components/Forbidden";

export default function Root() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    authClient.init().then(
      () => setStatus("ready"),
      (error) => {
        console.error("Error de autenticación:", error);
        setStatus("failed");
      },
    );
  }, []);

  const loadingIndicator = (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "18px",
      }}
    >
      {t("common.loading")}
    </div>
  );

  if (status === "failed") return <Forbidden onRetry={() => void authClient.login()} />;
  if (status === "loading") return loadingIndicator;

  return (
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>
  );
}
