import { Card, Flex, Typography, theme } from "antd";
import { useTranslation } from "react-i18next";
import { useExpiringFiles } from "../../hooks/useExpiry";
import { useFolderContentActions } from "../../hooks/useFolderContentActions";
import { useRecentFiles } from "../../hooks/useRecentFiles";
import { useThumbnail } from "../../hooks/useThumbnail";
import type { FileSystemNode } from "../../models/FileSystemNode";
import { getExpiry } from "../../utils/expiry";
import { isPreviewableContentType } from "../../utils/filePreview";
import FilePreviewModal from "./FilePreviewModal";

const RECENT_SHOWN = 6;
const ignore = () => {};

function HomeFile({ node }: { node: FileSystemNode }) {
  const { t, i18n } = useTranslation();
  const { token } = theme.useToken();
  const thumbnail = useThumbnail(node);
  const { fileTypeIcon, handleActivate, handleDownload, previewing, setPreviewing } = useFolderContentActions(node, {
    selectionActive: false,
    onToggleSelect: ignore,
  });
  const expiry = getExpiry(node.metadata.expiresOn, i18n.language);
  const previewable = isPreviewableContentType(node.name, node.metadata.contentType);

  return (
    <>
      <Card
        hoverable
        onClick={previewable ? handleActivate : handleDownload}
        style={{ flex: "0 0 220px", borderColor: token.colorBorderSecondary }}
        styles={{ body: { padding: 8 } }}
      >
        <Flex align="center" gap={8}>
          {thumbnail ? (
            <img
              src={thumbnail}
              alt=""
              style={{ width: 40, height: 40, objectFit: "cover", objectPosition: "top", borderRadius: token.borderRadiusSM }}
            />
          ) : (
            <Flex align="center" justify="center" style={{ width: 40, height: 40, fontSize: 20, flexShrink: 0 }}>
              {fileTypeIcon}
            </Flex>
          )}
          <div style={{ minWidth: 0 }}>
            <Typography.Text ellipsis={{ tooltip: node.name }} style={{ display: "block" }}>
              {node.name}
            </Typography.Text>
            {expiry && (
              <Typography.Text type={expiry.expired ? "danger" : "warning"} style={{ fontSize: 12 }}>
                {t(expiry.key, { date: expiry.date })}
              </Typography.Text>
            )}
          </div>
        </Flex>
      </Card>
      <FilePreviewModal node={previewing ? node : null} onClose={() => setPreviewing(false)} />
    </>
  );
}

/** A horizontal row of files; renders nothing until there is something to show. */
function Section({ title, files }: { title: string; files: FileSystemNode[] }) {
  const { token } = theme.useToken();
  if (files.length === 0) return null;

  return (
    <section aria-label={title} style={{ marginBottom: 24 }}>
      <Typography.Title level={5}>{title}</Typography.Title>
      <Flex gap={12} style={{ overflowX: "auto", paddingBottom: 8, scrollbarWidth: "thin", scrollbarColor: `${token.colorFill} transparent` }}>
        {files.map((node) => (
          <HomeFile key={node.id} node={node} />
        ))}
      </Flex>
    </section>
  );
}

export default function HomeSections() {
  const { t } = useTranslation();
  const expiring = useExpiringFiles().data ?? [];
  const recent = (useRecentFiles(20).data ?? [])
    .filter((node) => node.metadata.type === "FILE" && isPreviewableContentType(node.name, node.metadata.contentType))
    .slice(0, RECENT_SHOWN);

  return (
    <>
      <Section title={t("files.expiry.homeTitle")} files={expiring} />
      <Section title={t("files.recent.title")} files={recent} />
    </>
  );
}
