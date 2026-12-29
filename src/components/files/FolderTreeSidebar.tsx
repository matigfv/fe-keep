import LoadError from "../LoadError";
import { useMemo, useRef } from "react";
import { Button, Flex, Spin, Tooltip, Tree, theme, type TreeDataNode } from "antd";
import FolderOutlined from "@ant-design/icons/FolderOutlined";
import UploadOutlined from "@ant-design/icons/UploadOutlined";
import StarOutlined from "@ant-design/icons/StarOutlined";
import HistoryOutlined from "@ant-design/icons/HistoryOutlined";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import UsergroupAddOutlined from "@ant-design/icons/UsergroupAddOutlined";
import { useNavigate, useLocation } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useFileSystemTree } from "../../hooks/useFileSystemTree";
import { useMoveNode, MOVE_NODE_DATA_TYPE } from "../../hooks/useMoveNode";
import { useUploadQueue } from "../../uploads/UploadQueueContext";
import { useTourRefs } from "../../tour/TourRefsContext";
import type { FileSystemNode } from "../../models/FileSystemNode";
import WorkspaceUsageIndicator from "./WorkspaceUsageIndicator";

interface FolderTreeSidebarProps {
  activeFolderId: string;
  onNavigate?: () => void;
}

// Folders only: files live in the main panel, and listing them here buried the hierarchy.
function toTreeData(nodes: FileSystemNode[]): TreeDataNode[] {
  return nodes.filter((node) => node.metadata.type === "FOLDER").map((node) => ({
    key: node.id,
    title: (
      <Tooltip title={node.name} placement="right" mouseEnterDelay={0.4}>
        <span
          style={{
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {node.name}
        </span>
      </Tooltip>
    ),
    icon: <FolderOutlined />,
    isLeaf: !node.children?.some((child) => child.metadata.type === "FOLDER"),
    children: node.children?.length ? toTreeData(node.children) : undefined,
  }));
}

export default function FolderTreeSidebar({ activeFolderId, onNavigate }: FolderTreeSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const { data: tree = [], isLoading, isLoadingError, retry } = useFileSystemTree();
  const { moveIfValid } = useMoveNode();
  const { runUploads } = useUploadQueue();
  const { registerRef } = useTourRefs();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // El primer nodo es la carpeta raíz ("Home") del backend — la sidebar la trata como
  // el propio "Inicio" en vez de mostrarla como un nodo más para expandir.
  const treeData: TreeDataNode[] = useMemo(() => toTreeData(tree[0]?.children ?? []), [tree]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    await runUploads(activeFolderId, fileList, t);
  };

  const goTo = (to: "/favorites" | "/recent" | "/trash" | "/shared-with-me") => {
    navigate({ to });
    onNavigate?.();
  };

  return (
    <>
      <Button
        ref={(el) => registerRef("upload", el)}
        type="primary"
        icon={<UploadOutlined />}
        block
        style={{ marginBottom: 12 }}
        onClick={() => fileInputRef.current?.click()}
      >
        {t("files.uploadFile")}
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          void handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
      <Flex vertical gap={2} style={{ marginBottom: 16 }}>
        {(
          [
            ["/favorites", <StarOutlined />, "files.favoritesTitle", "favorites"],
            ["/recent", <HistoryOutlined />, "files.recentTitle", undefined],
            ["/shared-with-me", <UsergroupAddOutlined />, "files.sharedWithMe.title", undefined],
            ["/trash", <DeleteOutlined />, "files.trashTitle", "trash"],
          ] as const
        ).map(([to, icon, label, tourKey]) => {
          const active = location.pathname.startsWith(to === "/shared-with-me" ? "/shared" : to);
          return (
            <Button
              key={to}
              ref={tourKey ? (el) => registerRef(tourKey, el) : undefined}
              type="text"
              icon={icon}
              block
              aria-current={active ? "page" : undefined}
              style={{
                justifyContent: "flex-start",
                background: active ? token.colorPrimaryBg : undefined,
                color: active ? token.colorPrimaryText : undefined,
                fontWeight: active ? 600 : undefined,
              }}
              onClick={() => goTo(to)}
            >
              {t(label)}
            </Button>
          );
        })}
      </Flex>
      {isLoading ? (
        <Flex justify="center" style={{ padding: 16 }}>
          <Spin />
        </Flex>
      ) : isLoadingError ? (
        <LoadError onRetry={retry} />
      ) : (
        <Tree
          treeData={treeData}
          selectedKeys={[activeFolderId]}
          defaultExpandAll
          showIcon
          blockNode
          draggable={{ icon: false }}
          // Solo se puede soltar "adentro" de una carpeta (dropPosition 0), no como
          // hermano antes/después de un nodo — acá no hay reordenamiento, solo mover.
          allowDrop={({ dropPosition }) => dropPosition === 0}
          onDragStart={({ event, node }) => {
            event.dataTransfer.setData(MOVE_NODE_DATA_TYPE, String(node.key));
            event.dataTransfer.effectAllowed = "move";
          }}
          onDrop={({ event, node }) => {
            const draggedId = event.dataTransfer.getData(MOVE_NODE_DATA_TYPE);
            moveIfValid(draggedId, String(node.key));
          }}
          onSelect={(keys) => {
            const folderId = keys[0];
            if (typeof folderId !== "string") return;
            navigate({ to: "/files/$folderId", params: { folderId } });
            onNavigate?.();
          }}
        />
      )}
      <div ref={(el) => registerRef("storage", el)}>
        <WorkspaceUsageIndicator />
      </div>
    </>
  );
}
