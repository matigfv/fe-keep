import { Card, Flex, Typography, theme } from "antd";
import { useTranslation } from "react-i18next";
import { useFolderContentActions } from "../../hooks/useFolderContentActions";
import { useRecentFiles } from "../../hooks/useRecentFiles";
import { useThumbnail } from "../../hooks/useThumbnail";
import type { FileSystemNode } from "../../models/FileSystemNode";
import { isPreviewableContentType } from "../../utils/filePreview";
import FilePreviewModal from "./FilePreviewModal";

const SHOWN = 6;
const ignore = () => {};

function RecentFile({ node }: { node: FileSystemNode }) {
  const { token } = theme.useToken();
  const thumbnail = useThumbnail(node);
  const { fileTypeIcon, handleActivate, previewing, setPreviewing } = useFolderContentActions(node, {
    selectionActive: false,
    onToggleSelect: ignore,
  });

  return (
    <>
      <Card
        hoverable
        onClick={handleActivate}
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
            <Flex align="center" justify="center" style={{ width: 40, height: 40, fontSize: 20 }}>
              {fileTypeIcon}
            </Flex>
          )}
          <Typography.Text ellipsis={{ tooltip: node.name }} style={{ minWidth: 0 }}>
            {node.name}
          </Typography.Text>
        </Flex>
      </Card>
      <FilePreviewModal node={previewing ? node : null} onClose={() => setPreviewing(false)} />
    </>
  );
}

/** Last opened files, shown on the home screen. Renders nothing until there is something to show. */
export default function RecentFiles() {
  const { t } = useTranslation();
  const { data } = useRecentFiles(20);
  const files = (data ?? [])
    .filter((node) => node.metadata.type === "FILE" && isPreviewableContentType(node.name, node.metadata.contentType))
    .slice(0, SHOWN);

  if (files.length === 0) return null;

  return (
    <section aria-label={t("files.recent.title")} style={{ marginBottom: 24 }}>
      <Typography.Title level={5}>{t("files.recent.title")}</Typography.Title>
      <Flex gap={12} style={{ overflowX: "auto", paddingBottom: 4 }}>
        {files.map((node) => (
          <RecentFile key={node.id} node={node} />
        ))}
      </Flex>
    </section>
  );
}
