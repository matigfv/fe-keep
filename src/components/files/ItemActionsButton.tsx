import { Button, Dropdown, type MenuProps } from "antd";
import MoreOutlined from "@ant-design/icons/MoreOutlined";
import { useTranslation } from "react-i18next";

/** Touch replacement for the context menu, whose long-press gesture is taken by selection. */
export default function ItemActionsButton({ menu }: { menu: MenuProps }) {
  const { t } = useTranslation();
  return (
    <span onClick={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
      <Dropdown menu={menu} trigger={["click"]}>
        <Button size="small" icon={<MoreOutlined />} aria-label={t("files.moreActions")} />
      </Dropdown>
    </span>
  );
}
