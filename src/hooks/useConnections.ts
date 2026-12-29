import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createConnection,
  getConnections,
  revokeConnection,
  shareWithConnection,
  unshareFromConnection,
  type ConnectionPermission,
} from "../api/connectionsApi";
import { useCurrentWorkspace } from "../workspace/WorkspaceContext";
import { useUserRoles } from "./useUserRoles";

const CONNECTIONS_QUERY_KEY = ["connections"] as const;

/** Only admins manage connections, so nobody else asks for them. */
export const useConnections = () => {
  const workspaceId = useCurrentWorkspace().currentWorkspace?.workspaceId;
  const { isAdmin } = useUserRoles();
  return useQuery({
    queryKey: [...CONNECTIONS_QUERY_KEY, workspaceId],
    queryFn: () => getConnections(workspaceId!),
    enabled: isAdmin && workspaceId !== undefined,
  });
};

const useConnectionMutation = <V, R>(mutationFn: (variables: V, workspaceId: number) => Promise<R>) => {
  const queryClient = useQueryClient();
  const workspaceId = useCurrentWorkspace().currentWorkspace?.workspaceId;
  return useMutation({
    mutationFn: (variables: V) => mutationFn(variables, workspaceId!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
  });
};

export const useCreateConnection = () =>
  useConnectionMutation((name: string, workspaceId) => createConnection(workspaceId, name));

export const useRevokeConnection = () =>
  useConnectionMutation((id: number, workspaceId) => revokeConnection(id, workspaceId));

export const useShareWithConnection = () =>
  useConnectionMutation((v: { id: number; folderId: string; permission: ConnectionPermission }, workspaceId) =>
    shareWithConnection(v.id, workspaceId, v.folderId, v.permission),
  );

export const useUnshareFromConnection = () =>
  useConnectionMutation((v: { id: number; folderId: string }, workspaceId) =>
    unshareFromConnection(v.id, workspaceId, v.folderId),
  );
