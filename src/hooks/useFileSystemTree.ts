import { useQuery } from "@tanstack/react-query";
import { getFileSystemTree } from "../api/foldersApi";
import { useCurrentWorkspace } from "../workspace/WorkspaceContext";

export const FILE_SYSTEM_TREE_QUERY_KEY = ["file-system-tree"] as const;

export const useFileSystemTree = () => {
  const { currentWorkspace, isLoading: isWorkspaceLoading, isError: isWorkspaceError, refetch: refetchWorkspaces } = useCurrentWorkspace();
  const workspaceId = currentWorkspace?.workspaceId;

  const query = useQuery({
    queryKey: [...FILE_SYSTEM_TREE_QUERY_KEY, workspaceId],
    queryFn: () => getFileSystemTree(workspaceId!),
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
