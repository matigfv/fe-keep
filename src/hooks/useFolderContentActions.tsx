import { useRef, useState, type DragEvent } from "react";
import { App as AntdApp, Input, Typography, type MenuProps } from "antd";
import { useTranslation } from "react-i18next";
import BgColorsOutlined from "@ant-design/icons/BgColorsOutlined";
import CalendarOutlined from "@ant-design/icons/CalendarOutlined";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import DownloadOutlined from "@ant-design/icons/DownloadOutlined";
import EditOutlined from "@ant-design/icons/EditOutlined";
import EyeOutlined from "@ant-design/icons/EyeOutlined";
import HistoryOutlined from "@ant-design/icons/HistoryOutlined";
import ShareAltOutlined from "@ant-design/icons/ShareAltOutlined";
import UsergroupAddOutlined from "@ant-design/icons/UsergroupAddOutlined";
import { useNavigate } from "@tanstack/react-router";
import { FileSystemNodeType, type FileSystemNode } from "../models/FileSystemNode";
import { useDeleteFolder } from "./useDeleteFolder";
import { useSetExpiration } from "./useExpiry";
import { getExpirySuggestion } from "../api/foldersApi";
import { useDownloadFile } from "./useDownloadFile";
import { useMoveNode, MOVE_NODE_DATA_TYPE } from "./useMoveNode";
import { useUserRoles } from "./useUserRoles";
import { useConnections, useShareWithConnection, useUnshareFromConnection } from "./useConnections";
import type { ConnectionPermission } from "../api/connectionsApi";
import { useToggleFavorite } from "./useFavorites";
import { isPreviewableContentType } from "../utils/filePreview";
import { isTouchDevice } from "../utils/isTouchDevice";
import { getFileTypeIcon } from "../utils/getFileTypeIcon";

const LONG_PRESS_MS = 450;

/**
 * Shared behavior behind both the grid card (FolderContentCard) and the list row
 * (FolderContentRow) so context-menu actions, drag&drop and delete/rename/preview stay in sync
 * between the two view modes instead of drifting apart.
 */
export function useFolderContentActions(
  node: FileSystemNode,
  selection?: { selectionActive: boolean; onToggleSelect: (id: string) => void },
) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { message, modal } = AntdApp.useApp();
  const { isAdmin } = useUserRoles();
  const deleteMutation = useDeleteFolder();
  const downloadMutation = useDownloadFile();
  const { data: connections = [] } = useConnections();
  const connectMutation = useShareWithConnection();
  const disconnectMutation = useUnshareFromConnection();
  const toggleFavoriteMutation = useToggleFavorite();
  const expirationMutation = useSetExpiration();
  const { moveIfValid } = useMoveNode();
  const [renaming, setRenaming] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [sharingWithPerson, setSharingWithPerson] = useState(false);
  const [viewingActivity, setViewingActivity] = useState(false);
  const [dragDepth, setDragDepth] = useState(0);

  const isFolder = node.metadata.type === FileSystemNodeType.FOLDER;
  const previewable = !isFolder && isPreviewableContentType(node.name, node.metadata.contentType);
  const fileTypeIcon = getFileTypeIcon(node.metadata.contentType);
  const isFavorite = node.metadata.favorite;

  const handleToggleFavorite = (domEvent: { stopPropagation: () => void }) => {
    domEvent.stopPropagation();
    toggleFavoriteMutation.mutate(
      { nodeId: node.id, favorite: !isFavorite },
      {
        onError: () => message.error(t("files.favoriteToggleFailed", { name: node.name })),
      },
    );
  };

  const handleDownload = () => {
    downloadMutation.mutate(node.id, {
      onError: () => message.error(t("files.downloadFailed", { name: node.name })),
    });
  };

  const handleExpiry = async () => {
    const suggested = node.metadata.expiresOn ? null : await getExpirySuggestion(node.id).catch(() => null);
    let expiresOn = node.metadata.expiresOn ?? suggested ?? "";
    modal.confirm({
      title: t("files.expiry.modalTitle", { name: node.name }),
      content: (
        <>
          <Input
            type="date"
            defaultValue={expiresOn}
            aria-label={t("files.expiry.menuLabel")}
            onChange={(event) => (expiresOn = event.target.value)}
          />
          <Typography.Text type="secondary">
            {t(suggested ? "files.expiry.suggested" : "files.expiry.hint")}
          </Typography.Text>
        </>
      ),
      okText: t("files.expiry.save"),
      cancelText: t("files.cancel"),
      onOk: () =>
        expirationMutation
          .mutateAsync({ nodeId: node.id, expiresOn: expiresOn || null })
          .catch(() => void message.error(t("files.expiry.saveFailed"))),
    });
  };

  const handleDelete = () => {
    modal.confirm({
      title: t("files.deleteConfirmTitle", { name: node.name }),
      content: isFolder ? t("files.deleteConfirmFolderContent") : t("files.deleteConfirmFileContent"),
      okText: t("files.delete"),
      okButtonProps: { danger: true },
      cancelText: t("files.cancel"),
      onOk: () =>
        deleteMutation.mutateAsync(node.id).catch(() => {
          message.error(t("files.deleteFailed", { name: node.name }));
        }),
    });
  };

  // Connections (API keys) only take folders; what they already see is listed with a "stop sharing".
  const connectionItems = isFolder
    ? connections.map((connection) =>
        connection.folders.some((folder) => String(folder.folderId) === node.id)
          ? { key: `disconnect:${connection.id}`, label: t("files.unshareWith", { apiName: connection.name }) }
          : {
              key: `connection:${connection.id}`,
              label: connection.name,
              children: (["READ", "READ_WRITE"] as const).map((permission) => ({
                key: `connect:${connection.id}:${permission}`,
                label: t(`connections.permission.${permission}`),
              })),
            },
      )
    : [];

  const menuItems: MenuProps["items"] = [
    ...(previewable ? [{ key: "preview", label: t("files.preview"), icon: <EyeOutlined /> }] : []),
    { key: "download", label: t("files.download"), icon: <DownloadOutlined /> },
    { key: "rename", label: t("files.rename"), icon: <EditOutlined /> },
    { key: "activity", label: t("files.activity.menuLabel"), icon: <HistoryOutlined /> },
    ...(isFolder ? [] : [{ key: "expiry", label: t("files.expiry.menuLabel"), icon: <CalendarOutlined /> }]),
    ...(isFolder ? [{ key: "customize", label: t("files.customize"), icon: <BgColorsOutlined /> }] : []),
    ...(isAdmin && connectionItems.length > 0
      ? [{ key: "share", label: t("files.shareWith"), icon: <ShareAltOutlined />, children: connectionItems }]
      : []),
    ...(isAdmin
      ? [
          {
            key: "share-with-person",
            label: t("files.shareWithPerson.menuLabel"),
            icon: <UsergroupAddOutlined />,
          },
        ]
      : []),
    { key: "delete", label: t("files.delete"), icon: <DeleteOutlined />, danger: true },
  ];

  const handleMenuClick: MenuProps["onClick"] = ({ key, domEvent }) => {
    domEvent.stopPropagation();
    if (key === "preview") setPreviewing(true);
    if (key === "download") handleDownload();
    if (key === "expiry") void handleExpiry();
    if (key === "rename") setRenaming(true);
    if (key === "activity") setViewingActivity(true);
    if (key === "customize") setCustomizing(true);
    if (key === "share-with-person") setSharingWithPerson(true);
    if (key === "delete") handleDelete();
    if (key.startsWith("connect:")) {
      const [, id, permission] = key.split(":");
      connectMutation.mutate(
        { id: Number(id), folderId: node.id, permission: permission as ConnectionPermission },
        {
          onSuccess: () => message.success(t("connections.shared", { name: node.name })),
          onError: () => message.error(t("connections.shareFailed")),
        },
      );
    } else if (key.startsWith("disconnect:")) {
      disconnectMutation.mutate(
        { id: Number(key.slice("disconnect:".length)), folderId: node.id },
        { onError: () => message.error(t("connections.unshareFailed")) },
      );
    }
  };

  // Touch: a long press selects (and replaces the context menu, which would otherwise open on the
  // same gesture); drag&drop is disabled because the browser turns a long press into a drag.
  const longPressTimer = useRef<number>(undefined);
  const longPressed = useRef(false);
  const cancelLongPress = () => window.clearTimeout(longPressTimer.current);
  const touchHandlers = isTouchDevice
    ? {
        onTouchStart: () => {
          longPressed.current = false;
          longPressTimer.current = window.setTimeout(() => {
            longPressed.current = true;
            navigator.vibrate?.(10);
            selection?.onToggleSelect(node.id);
          }, LONG_PRESS_MS);
        },
        onTouchMove: cancelLongPress,
        onTouchEnd: cancelLongPress,
        onTouchCancel: cancelLongPress,
      }
    : {};

  const handleActivate = () => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    if (selection?.selectionActive) {
      selection.onToggleSelect(node.id);
      return;
    }
    if (isFolder) {
      navigate({ to: "/files/$folderId", params: { folderId: node.id } });
    } else if (previewable) {
      setPreviewing(true);
    }
  };

  const dragHandlers = {
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData(MOVE_NODE_DATA_TYPE, node.id);
      e.dataTransfer.effectAllowed = "move";
    },
    onDragEnter: (e: DragEvent) => {
      if (!isFolder) return;
      e.preventDefault();
      setDragDepth((d) => d + 1);
    },
    onDragOver: (e: DragEvent) => {
      if (!isFolder) return;
      e.preventDefault();
    },
    onDragLeave: (e: DragEvent) => {
      if (!isFolder) return;
      e.preventDefault();
      setDragDepth((d) => Math.max(0, d - 1));
    },
    onDrop: (e: DragEvent) => {
      if (!isFolder) return;
      e.preventDefault();
      setDragDepth(0);
      const draggedId = e.dataTransfer.getData(MOVE_NODE_DATA_TYPE);
      moveIfValid(draggedId, node.id);
    },
  };

  return {
    isFolder,
    previewable,
    fileTypeIcon,
    menuItems,
    handleMenuClick,
    handleDownload,
    handleActivate,
    dragDepth,
    dragHandlers,
    touchHandlers,
    isTouchDevice,
    renaming,
    setRenaming,
    previewing,
    setPreviewing,
    customizing,
    setCustomizing,
    sharingWithPerson,
    setSharingWithPerson,
    viewingActivity,
    setViewingActivity,
    isFavorite,
    handleToggleFavorite,
  };
}
