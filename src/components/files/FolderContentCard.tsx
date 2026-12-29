import { useState } from "react";
import { Avatar, Card, Checkbox, Dropdown, Tooltip, Typography, theme } from "antd";
import { useTranslation } from "react-i18next";
import StarFilled from "@ant-design/icons/StarFilled";
import StarOutlined from "@ant-design/icons/StarOutlined";
import UsergroupAddOutlined from "@ant-design/icons/UsergroupAddOutlined";
import { getExpiry } from "../../utils/expiry";
import { formatFileSize } from "../../utils/formatFileSize";
import { shareAbbreviation } from "../../utils/shareAbbreviation";
import { getFolderIcon } from "../../utils/folderCustomization";
import type { FileSystemNode } from "../../models/FileSystemNode";
import { useFolderContentActions } from "../../hooks/useFolderContentActions";
import { useThumbnail } from "../../hooks/useThumbnail";
import ItemActionsButton from "./ItemActionsButton";
import FileActivityModal from "./FileActivityModal";
import FilePreviewModal from "./FilePreviewModal";
import FolderCustomizeModal from "./FolderCustomizeModal";
import RenameNodeModal from "./RenameNodeModal";
import ShareWithPersonModal from "./ShareWithPersonModal";

interface FolderContentCardProps {
  node: FileSystemNode;
  selected: boolean;
  selectionActive: boolean;
  onToggleSelect: (id: string) => void;
}

export default function FolderContentCard({
  node,
  selected,
  selectionActive,
  onToggleSelect,
}: FolderContentCardProps) {
  const { t, i18n } = useTranslation();
  const { token } = theme.useToken();
  const [hovering, setHovering] = useState(false);
  const {
    isFolder,
    fileTypeIcon,
    menuItems,
    handleMenuClick,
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
  } = useFolderContentActions(node, { selectionActive, onToggleSelect });
  const folderIcon = getFolderIcon(node.metadata.folderIcon);
  const folderColor = node.metadata.folderColor;
  const thumbnail = useThumbnail(node);
  const expiry = getExpiry(node.metadata.expiresOn, i18n.language);

  return (
    <>
      {/* Evita que el click derecho también dispare el menú de "Crear carpeta" del panel */}
      <div
        onContextMenu={(e) => e.stopPropagation()}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        style={{ position: "relative" }}
      >
        {(!isTouchDevice || selected || selectionActive) && (
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 2,
            opacity: selected || selectionActive || hovering ? 1 : 0,
            transition: "opacity 0.15s ease",
            background: token.colorBgContainer,
            borderRadius: token.borderRadiusSM,
          }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(node.id);
          }}
        >
          <Checkbox checked={selected} />
        </div>
        )}
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {node.shareWith && node.shareWith.length > 0 && (
            <Avatar.Group>
              {node.shareWith.map((apiName) => (
                <Tooltip key={apiName} title={t("files.sharedWithTooltip", { apiName })}>
                  <Avatar
                    size={28}
                    style={{
                      backgroundColor: token.colorPrimary,
                      fontSize: 10,
                      fontWeight: 600,
                      cursor: "default",
                    }}
                  >
                    {shareAbbreviation(apiName)}
                  </Avatar>
                </Tooltip>
              ))}
            </Avatar.Group>
          )}
          {node.metadata.sharedWithUserCount > 0 && (
            <Tooltip title={t("files.shareWithPerson.sharedWithCountTooltip", { count: node.metadata.sharedWithUserCount })}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  fontSize: 16,
                  color: token.colorPrimary,
                  background: token.colorBgContainer,
                  borderRadius: token.borderRadiusSM,
                  lineHeight: 0,
                  padding: 2,
                }}
              >
                <UsergroupAddOutlined />
              </span>
            </Tooltip>
          )}
          {(!isTouchDevice || isFavorite) && (
          <Tooltip title={t(isFavorite ? "files.removeFromFavorites" : "files.addToFavorites")}>
            <span
              role="button"
              aria-label={t(isFavorite ? "files.removeFromFavorites" : "files.addToFavorites")}
              onClick={handleToggleFavorite}
              style={{
                cursor: "pointer",
                fontSize: 18,
                color: isFavorite ? token.colorWarning : token.colorTextTertiary,
                opacity: isFavorite || selected || selectionActive || hovering ? 1 : 0,
                transition: "opacity 0.15s ease",
                background: token.colorBgContainer,
                borderRadius: token.borderRadiusSM,
                lineHeight: 0,
                padding: 2,
              }}
            >
              {isFavorite ? <StarFilled /> : <StarOutlined />}
            </span>
          </Tooltip>
          )}
          {isTouchDevice && <ItemActionsButton menu={{ items: menuItems, onClick: handleMenuClick }} />}
        </div>
        <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} trigger={isTouchDevice ? [] : ["contextMenu"]}>
          <Card
            hoverable
            draggable={!isTouchDevice}
            {...dragHandlers}
            {...touchHandlers}
            style={{
              userSelect: isTouchDevice ? "none" : undefined,
              WebkitTouchCallout: "none",
              width: "100%",
              border: `1px ${dragDepth > 0 ? "dashed" : "solid"} ${
                dragDepth > 0 || selected ? token.colorPrimary : token.colorBorderSecondary
              }`,
              background: dragDepth > 0 || selected ? token.colorPrimaryBg : undefined,
              transition: "border-color 0.15s ease, background 0.15s ease",
            }}
            styles={{ body: { padding: 12 } }}
            onClick={handleActivate}
          >
            {thumbnail ? (
              <img
                src={thumbnail}
                alt=""
                style={{
                  display: "block",
                  width: "100%",
                  height: 92,
                  marginBottom: 12,
                  objectFit: "cover",
                  objectPosition: "top",
                  borderRadius: token.borderRadiusLG,
                  background: "#fff",
                }}
              />
            ) : (
              <div
                style={{
                  width: 56,
                  height: 56,
                  margin: "24px auto 12px",
                  borderRadius: token.borderRadiusLG,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  color: isFolder ? (folderColor ?? token.colorTextSecondary) : token.colorTextSecondary,
                  background: "color-mix(in srgb, currentColor 14%, transparent)",
                }}
              >
                {isFolder ? folderIcon : fileTypeIcon}
              </div>
            )}
            <Typography.Paragraph
              strong
              ellipsis={{ rows: 2, tooltip: node.name }}
              style={{ marginBottom: 4, minHeight: "3em", lineHeight: 1.5, wordBreak: "break-word" }}
            >
              {node.name}
            </Typography.Paragraph>
            <Typography.Text type="secondary" style={{ display: "block", fontSize: 12 }}>
              {isFolder
                ? new Date(node.metadata.lastModified).toLocaleDateString(i18n.language, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : formatFileSize(node.metadata.size ?? 0)}
            </Typography.Text>
            {expiry && (
              <Typography.Text type={expiry.expired ? "danger" : "warning"} style={{ display: "block", fontSize: 12 }}>
                {t(expiry.key, { date: expiry.date })}
              </Typography.Text>
            )}
          </Card>
        </Dropdown>
      </div>
      <RenameNodeModal node={renaming ? node : null} onClose={() => setRenaming(false)} />
      <FilePreviewModal node={previewing ? node : null} onClose={() => setPreviewing(false)} />
      <FolderCustomizeModal
        key={customizing ? node.id : "closed"}
        node={
          customizing
            ? { id: node.id, name: node.name, color: node.metadata.folderColor, icon: node.metadata.folderIcon }
            : null
        }
        onClose={() => setCustomizing(false)}
      />
      <ShareWithPersonModal
        node={sharingWithPerson ? { id: node.id, name: node.name } : null}
        onClose={() => setSharingWithPerson(false)}
      />
      <FileActivityModal
        node={viewingActivity ? { id: node.id, name: node.name } : null}
        onClose={() => setViewingActivity(false)}
      />
    </>
  );
}
