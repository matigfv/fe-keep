import { useQuery } from "@tanstack/react-query";
import { api, LARGE_FILE_TIMEOUT_MS } from "../api/axios";
import type { FileSystemNode } from "../models/FileSystemNode";
import { isPdfContentType } from "../utils/filePreview";

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** First page of a PDF as a data URL, or null (not a PDF, still loading, or the backend has none). */
export function useThumbnail(node: FileSystemNode): string | null {
  const { data } = useQuery({
    queryKey: ["thumbnail", node.id],
    queryFn: async () => {
      const response = await api.get<Blob>(`folders/${node.id}/thumbnail`, {
        responseType: "blob",
        timeout: LARGE_FILE_TIMEOUT_MS,
      });
      return toDataUrl(response.data);
    },
    enabled: isPdfContentType(node.metadata.contentType),
    staleTime: Infinity,
    retry: false,
  });
  return data ?? null;
}
