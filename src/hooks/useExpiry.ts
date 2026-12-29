import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getExpiringFiles, setExpiration } from "../api/foldersApi";
import { useCurrentWorkspace } from "../workspace/WorkspaceContext";
import { FAVORITES_QUERY_KEY } from "./useFavorites";
import { FILE_SYSTEM_TREE_QUERY_KEY } from "./useFileSystemTree";
import { FOLDER_SUBTREE_QUERY_KEY } from "./useFolderSubtree";
import { RECENT_FILES_QUERY_KEY } from "./useRecentFiles";

const EXPIRING_FILES_QUERY_KEY = ["expiring-files"] as const;

export const useExpiringFiles = () => {
  const workspaceId = useCurrentWorkspace().currentWorkspace?.workspaceId;
  return useQuery({
    queryKey: [...EXPIRING_FILES_QUERY_KEY, workspaceId],
    queryFn: () => getExpiringFiles(workspaceId!),
    enabled: workspaceId !== undefined,
  });
};

export const useSetExpiration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ nodeId, expiresOn }: { nodeId: string; expiresOn: string | null }) => setExpiration(nodeId, expiresOn),
    onSuccess: () =>
      Promise.all(
        [EXPIRING_FILES_QUERY_KEY, FILE_SYSTEM_TREE_QUERY_KEY, FOLDER_SUBTREE_QUERY_KEY, RECENT_FILES_QUERY_KEY, FAVORITES_QUERY_KEY].map(
          (queryKey) => queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
};
