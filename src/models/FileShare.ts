export const SharePermission = {
  READ: "READ",
  WRITE: "WRITE",
  READ_WRITE: "READ_WRITE",
} as const;

export type SharePermission = (typeof SharePermission)[keyof typeof SharePermission];

/** A share with a specific person (by email). `expiresAt` null means it never expires. */
export interface UserFileShare {
  id: string;
  fileId: string;
  sharedWithUserId: string;
  sharedWithEmail: string;
  permission: SharePermission;
  expiresAt: string | null;
  createdAt: string;
}
