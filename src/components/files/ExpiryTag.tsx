import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { getExpiry } from "../../utils/expiry";

export default function ExpiryTag({ expiresOn }: { expiresOn: string | null | undefined }) {
  const { t, i18n } = useTranslation();
  const expiry = getExpiry(expiresOn, i18n.language);
  if (!expiry) return null;

  return (
    <Tag color={expiry.color} style={{ marginInlineEnd: 0, flexShrink: 0 }}>
      {t(expiry.key, { date: expiry.date })}
    </Tag>
  );
}
