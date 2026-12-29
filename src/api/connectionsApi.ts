import { api } from "./axios";

export type ConnectionPermission = "READ" | "READ_WRITE";

export interface Connection {
  id: number;
  name: string;
  prefix: string;
  folders: { folderId: number; name: string; permission: ConnectionPermission }[];
}

export const getConnections = (workspaceId: number) =>
  api.get<Connection[]>("connections", { params: { workspaceId } }).then((r) => r.data);

export const createConnection = (workspaceId: number, name: string) =>
  api.post<{ id: number; name: string; key: string }>("connections", { workspaceId, name }).then((r) => r.data);

export const revokeConnection = (id: number, workspaceId: number) =>
  api.delete(`connections/${id}`, { params: { workspaceId } }).then(() => undefined);

export const shareWithConnection = (id: number, workspaceId: number, folderId: string, permission: ConnectionPermission) =>
  api.post(`connections/${id}/folders`, { workspaceId, folderId: Number(folderId), permission }).then(() => undefined);

export const unshareFromConnection = (id: number, workspaceId: number, folderId: string) =>
  api.delete(`connections/${id}/folders/${folderId}`, { params: { workspaceId } }).then(() => undefined);
