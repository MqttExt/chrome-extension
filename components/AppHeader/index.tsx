import { Button, Dropdown, Tooltip } from "antd";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear, faMoon, faSun, faTableColumns } from "@fortawesome/free-solid-svg-icons";
import { STATUS_LABELS } from "@/constants/mqtt";
import type { MqttStatus } from "@/types/mqtt";

/** True inside the Electron desktop app (Windows/macOS), false in the Chrome extension. */
function isDesktopApp() {
  return typeof navigator !== "undefined" && navigator.userAgent.includes("Electron");
}

export function AppHeader({
  status,
  brokerName,
  brokerUrl,
  darkMode,
  sidebarOpen,
  onToggleTheme,
  onToggleSidebar,
}: {
  status: MqttStatus;
  brokerName: string;
  brokerUrl: string;
  darkMode: boolean;
  sidebarOpen: boolean;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">
          <Image src="/mqtt-ext-logo.png" alt="MQTT Ext" width={34} height={34} priority />
        </span>
        <div className="brand-text">
          <strong>MQTT Ext</strong>
          <span>{isDesktopApp() ? "MQTT client for desktop" : "MQTT client for Chrome"}</span>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="active-broker-summary">
          <span className="active-broker-label">
            Active workspace <span aria-hidden>·</span> <strong>{brokerName}</strong>
          </span>
          <span className="active-broker-url">{brokerUrl || "Not configured"}</span>
        </div>
        <span className={`status-pill status-${status}`}>
          <span className="status-dot" />
          {STATUS_LABELS[status]}
        </span>
        <Tooltip title={sidebarOpen ? "Hide brokers" : "Show brokers"}>
          <Button
            className={`icon-button ${sidebarOpen ? "is-active" : ""}`}
            aria-label={sidebarOpen ? "Hide broker list" : "Show broker list"}
            aria-pressed={sidebarOpen}
            icon={<FontAwesomeIcon icon={faTableColumns} />}
            onClick={onToggleSidebar}
          />
        </Tooltip>
        <Dropdown
          trigger={["click"]}
          placement="bottomRight"
          menu={{
            items: [
              {
                key: "theme",
                icon: <FontAwesomeIcon icon={darkMode ? faSun : faMoon} />,
                label: darkMode ? "Switch to light mode" : "Switch to dark mode",
              },
            ],
            onClick: ({ key }) => {
              if (key === "theme") onToggleTheme();
            },
          }}
        >
          <Button className="icon-button" aria-label="Settings" icon={<FontAwesomeIcon icon={faGear} />} />
        </Dropdown>
      </div>
    </header>
  );
}
