import { useEffect, useState } from "react";
import {
  Avatar,
  Divider,
  Flex,
  Grid,
  Popover,
  Tag,
  theme,
  Typography,
} from "antd";
import LogoutOutlined from "@ant-design/icons/LogoutOutlined";
import MoonOutlined from "@ant-design/icons/MoonOutlined";
import QuestionCircleOutlined from "@ant-design/icons/QuestionCircleOutlined";
import SettingOutlined from "@ant-design/icons/SettingOutlined";
import SunOutlined from "@ant-design/icons/SunOutlined";
import UserOutlined from "@ant-design/icons/UserOutlined";
import { useKeycloak } from "@react-keycloak/web";
import { useNavigate } from "@tanstack/react-router";
import { Header } from "antd/es/layout/layout";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useTheme } from "../theme/ThemeContext";
import { getUserDisplayName } from "../utils/userDisplayName";
import { useTourRefs } from "../tour/TourRefsContext";
import { AppsGrid } from "./AppsGrid";
import FileSearch from "./files/FileSearch";
import { isTouchDevice } from "../utils/isTouchDevice";
import LanguageSwitcher from "./LanguageSwitcher";
import WorkspaceSelector from "./WorkspaceSelector";
import AppTour from "./onboarding/AppTour";

const { Text } = Typography;
const { useBreakpoint } = Grid;

const USER_TYPE_COLOR: Record<string, string> = {
  PERSONAL: "blue",
  ENTERPRISE: "green",
};

interface ProfileMenuItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

function ProfileMenuItem({ icon, label, onClick, danger }: ProfileMenuItemProps) {
  const { token } = theme.useToken();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        border: "none",
        background: "transparent",
        font: "inherit",
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 16px",
        cursor: "pointer",
        color: danger ? token.colorError : token.colorText,
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = token.colorFillTertiary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <span style={{ fontSize: 15, display: "flex" }}>{icon}</span>
      <Text style={{ fontSize: 13, color: "inherit" }}>{label}</Text>
    </button>
  );
}

function ProfileTile({ icon, label, onClick }: Omit<ProfileMenuItemProps, "danger">) {
  const { token } = theme.useToken();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: "none",
        background: "transparent",
        font: "inherit",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        width: 72,
        padding: 8,
        borderRadius: token.borderRadiusLG,
        cursor: "pointer",
        color: token.colorText,
        textAlign: "center",
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = token.colorFillTertiary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <span style={{ fontSize: 20, display: "flex" }}>{icon}</span>
      <Text style={{ fontSize: 11 }}>{label}</Text>
    </button>
  );
}

export default function NavHeader() {
  const { t } = useTranslation();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const navigate = useNavigate();
  const { keycloak } = useKeycloak();
  const { token } = theme.useToken();
  const { isDark, toggleTheme } = useTheme();
  const { data: currentUser } = useCurrentUser();
  const [profileOpen, setProfileOpen] = useState(false);
  const { registerRef } = useTourRefs();

  const displayName = currentUser ? getUserDisplayName(currentUser) : null;
  const email = currentUser?.email;

  const closeProfile = () => setProfileOpen(false);

  // Tour: se muestra una única vez, automáticamente, la primera vez que un usuario entra (solo
  // en desktop — los targets de la sidebar no están visibles en mobile).
  const [tourOpen, setTourOpen] = useState(false);
  const shouldShowTour = !isMobile && currentUser?.metadata?.hasSeenTour === false;

  useEffect(() => {
    if (shouldShowTour && !tourOpen) {
      const timer = setTimeout(() => setTourOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [shouldShowTour, tourOpen]);

  const ProfilePopoverContent = (
    <div style={{ width: 220 }}>
      <div style={{ padding: "12px 16px" }}>
        <Text strong style={{ display: "block" }}>
          {displayName || email}
        </Text>
        {currentUser?.userType && (
          <Tag
            color={USER_TYPE_COLOR[currentUser.userType] ?? "default"}
            style={{ marginTop: 4, marginInlineEnd: 0 }}
          >
            {currentUser.userType}
          </Tag>
        )}
      </div>
      <Divider style={{ margin: 0 }} />
      {isMobile && (
        <div style={{ paddingTop: 8 }}>
          <WorkspaceSelector compact />
        </div>
      )}
      <Flex gap={8} style={{ padding: "8px 16px" }}>
        <ProfileTile
          icon={<SettingOutlined />}
          label={t("nav.settings")}
          onClick={() => {
            navigate({ to: "/settings" });
            closeProfile();
          }}
        />
        <ProfileTile
          icon={<QuestionCircleOutlined />}
          label={t("nav.help")}
          onClick={() => {
            navigate({ to: "/help" });
            closeProfile();
          }}
        />
        <ProfileTile
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          label={isDark ? t("nav.lightMode") : t("nav.darkMode")}
          onClick={() => {
            toggleTheme();
            closeProfile();
          }}
        />
      </Flex>
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "12px 16px" }}>
        <Flex justify="space-between" align="center">
          <Text type="secondary" style={{ fontSize: 11 }}>
            {t("nav.language")}
          </Text>
          <LanguageSwitcher />
        </Flex>
      </div>
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "12px 16px" }}>
        <Text type="secondary" style={{ fontSize: 11 }}>
          {t("nav.apps")}
        </Text>
        <div style={{ marginTop: 8 }}>
          <AppsGrid />
        </div>
      </div>
      <Divider style={{ margin: 0 }} />
      <div style={{ padding: "4px 0" }}>
        <ProfileMenuItem
          icon={<LogoutOutlined />}
          label={t("nav.logout")}
          danger
          onClick={() => {
            closeProfile();
            keycloak.logout();
          }}
        />
      </div>
    </div>
  );

  const UserAvatar = (
    <Popover
      content={ProfilePopoverContent}
      placement="bottomRight"
      trigger="click"
      open={profileOpen}
      onOpenChange={setProfileOpen}
      styles={{ root: { marginTop: 8 }, content: { padding: 0 } }}
    >
      <button
        type="button"
        aria-label={t("nav.account")}
        style={{ border: "none", background: "transparent", padding: 0, borderRadius: "50%", cursor: "pointer", display: "flex" }}
      >
        <Avatar
          size={isTouchDevice ? 44 : 36}
          icon={<UserOutlined />}
          style={{ backgroundColor: token.colorPrimary, flexShrink: 0, cursor: "pointer" }}
        />
      </button>
    </Popover>
  );

  return (
    <>
      <Header
        style={{
          position: "sticky",
          top: 0,
          width: "100%",
          zIndex: 100,
          background: token.colorBgContainer,
          padding: "0 16px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
        }}
      >
        {isMobile ? (
          <Flex align="center" gap={12} style={{ width: "100%" }}>
            <button
              onClick={() => navigate({ to: "/" })}
              aria-label={t("nav.home")}
              style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" }}
            >
              <img src="/logo.png" alt="Logo" style={{ height: 36, width: 36, borderRadius: 8 }} />
            </button>
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}>
              <FileSearch />
            </div>
            {UserAvatar}
          </Flex>
        ) : (
          <>
            <Flex style={{ flex: 1 }} align="center" gap={12}>
              <button
                onClick={() => navigate({ to: "/" })}
                aria-label={t("nav.home")}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  borderRadius: token.borderRadiusSM,
                }}
              >
                <img src="/logo.png" alt="Logo" style={{ height: 44, width: 44, borderRadius: 10 }} />
              </button>
              <WorkspaceSelector />
            </Flex>
            <Flex
              ref={(el: HTMLElement | null) => registerRef("search", el)}
              style={{ flex: 1 }}
              align="center"
              gap={12}
            >
              <FileSearch />
            </Flex>
            <Flex style={{ flex: 1 }} justify="flex-end" align="center">
              {UserAvatar}
            </Flex>
          </>
        )}
      </Header>

      {!isMobile && <AppTour open={tourOpen} onClose={() => setTourOpen(false)} />}
    </>
  );
}
