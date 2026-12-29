import { useQuery } from "@tanstack/react-query";
import { getRecentFiles } from "../api/foldersApi";
import { useCurrentWorkspace } from "../workspace/WorkspaceContext";

export const RECENT_FILES_QUERY_KEY = ["recent-files"] as const;

export const useRecentFiles = (limit?: number) => {
  const { currentWorkspace, isLoading: isWorkspaceLoading, isError: isWorkspaceError, refetch: refetchWorkspaces } = useCurrentWorkspace();
  const workspaceId = currentWorkspace?.workspaceId;

  const query = useQuery({
    queryKey: [...RECENT_FILES_QUERY_KEY, workspaceId, limit],
    queryFn: () => getRecentFiles(workspaceId!, limit),
    enabled: workspaceId !== undefined,
  });

  // The query stays disabled until the workspace is known; count that as loading too.
  return {
    ...query,
    isLoading: query.isLoading || isWorkspaceLoading,
    isLoadingError: query.isLoadingError || isWorkspaceError === true,
    retry: () => void (isWorkspaceError ? refetchWorkspaces?.() : query.refetch()),
  };
};
