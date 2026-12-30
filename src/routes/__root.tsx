import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { Layout } from "antd";
import { Content } from "antd/es/layout/layout";
import NavHeader from "../components/NavHeader";
import type { QueryClient } from "@tanstack/react-query";
import { memo } from "react";
import { QueryLoadingBoundary } from "../components/QueryLoadingBoundary";
import type { AuthContextState } from "../auth/AuthContext";
import type { authClient } from "../auth/authClient";

export interface RootRouteContext {
  queryClient: QueryClient;
  auth: AuthContextState & {
    firstLogin: boolean;
    client: typeof authClient;
  };
  skipAuth: boolean;
}
const MemoizedNavHeader = memo(NavHeader);

function RootComponent() {
  const { auth } = Route.useRouteContext();
  const showChrome = !auth.firstLogin;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {showChrome && <MemoizedNavHeader />}
      <Layout style={{ flex: 1, minHeight: 0 }}>
        <Content style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          <QueryLoadingBoundary>
            <Outlet />
          </QueryLoadingBoundary>
        </Content>
      </Layout>
    </Layout>
  );
}

export const Route = createRootRouteWithContext<RootRouteContext>()({
  component: RootComponent,
});
