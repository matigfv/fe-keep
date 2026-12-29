import { useState } from "react";
import { App as AntdApp, Button, Card, Flex, Input, Modal, Tag, Typography } from "antd";
import { useTranslation } from "react-i18next";
import {
  useConnections,
  useCreateConnection,
  useRevokeConnection,
  useUnshareFromConnection,
} from "../../hooks/useConnections";
import LoadError from "../LoadError";

const { Text, Paragraph } = Typography;

export function SettingConnections() {
  const { t } = useTranslation();
  const { message, modal } = AntdApp.useApp();
  const { data: connections, isLoading, isError, refetch } = useConnections();
  const createMutation = useCreateConnection();
  const revokeMutation = useRevokeConnection();
  const unshareMutation = useUnshareFromConnection();
  const [name, setName] = useState("");
  const [createdKey, setCreatedKey] = useState<string>();

  const handleCreate = () => {
    if (!name.trim()) return;
    createMutation.mutate(name.trim(), {
      onSuccess: (created) => {
        setName("");
        setCreatedKey(created.key);
      },
      onError: () => void message.error(t("connections.createFailed")),
    });
  };

  const handleRevoke = (id: number, connectionName: string) =>
    modal.confirm({
      title: t("connections.revokeTitle", { name: connectionName }),
      content: t("connections.revokeContent"),
      okText: t("connections.revoke"),
      okButtonProps: { danger: true },
      cancelText: t("files.cancel"),
      onOk: () => revokeMutation.mutateAsync(id).catch(() => void message.error(t("connections.revokeFailed"))),
    });

  return (
    <Card title={t("connections.title")} loading={isLoading}>
      <Paragraph type="secondary">{t("connections.hint")}</Paragraph>
      {isError && <LoadError onRetry={() => void refetch()} />}
      <Flex vertical gap={16}>
        {connections?.map((connection) => (
          <Flex key={connection.id} vertical gap={8}>
            <Flex justify="space-between" align="center" gap={8} wrap>
              <Text strong>
                {connection.name} <Text type="secondary">{connection.prefix}…</Text>
              </Text>
              <Button danger size="small" onClick={() => handleRevoke(connection.id, connection.name)}>
                {t("connections.revoke")}
              </Button>
            </Flex>
            <Flex gap={4} wrap>
              {connection.folders.length === 0 && <Text type="secondary">{t("connections.noFolders")}</Text>}
              {connection.folders.map((folder) => (
                <Tag
                  key={folder.folderId}
                  closable
                  onClose={(event) => {
                    event.preventDefault();
                    unshareMutation.mutate(
                      { id: connection.id, folderId: String(folder.folderId) },
                      { onError: () => void message.error(t("connections.unshareFailed")) },
                    );
                  }}
                >
                  {folder.name} · {t(`connections.permission.${folder.permission}`)}
                </Tag>
              ))}
            </Flex>
          </Flex>
        ))}
        <Flex gap={8}>
          <Input
            value={name}
            maxLength={100}
            placeholder={t("connections.namePlaceholder")}
            aria-label={t("connections.namePlaceholder")}
            onChange={(event) => setName(event.target.value)}
            onPressEnter={handleCreate}
          />
          <Button type="primary" loading={createMutation.isPending} disabled={!name.trim()} onClick={handleCreate}>
            {t("connections.create")}
          </Button>
        </Flex>
      </Flex>
      <Modal
        open={createdKey !== undefined}
        title={t("connections.keyTitle")}
        onCancel={() => setCreatedKey(undefined)}
        footer={<Button onClick={() => setCreatedKey(undefined)}>{t("connections.done")}</Button>}
        mask={{ closable: false }}
      >
        <Paragraph>{t("connections.keyHint")}</Paragraph>
        <Paragraph code copyable={{ text: createdKey }} style={{ wordBreak: "break-all" }}>
          {createdKey}
        </Paragraph>
      </Modal>
    </Card>
  );
}
