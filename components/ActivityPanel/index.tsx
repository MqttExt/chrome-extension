"use client";

import { useState, type KeyboardEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMessage, faRectangleList } from "@fortawesome/free-regular-svg-icons";
import type { MqttLogEntry, ReceivedMessage } from "@/types/mqtt";
import { LogPanel } from "../LogPanel";
import { MessagePanel } from "../MessagePanel";

type ActivityTab = "messages" | "logs";

export function ActivityPanel({
  messages,
  logs,
  subscriptionCount,
  onClearMessages,
  onClearLogs,
}: {
  messages: ReceivedMessage[];
  logs: MqttLogEntry[];
  subscriptionCount: number;
  onClearMessages: () => void;
  onClearLogs: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ActivityTab>("messages");
  const tabs: Array<{ key: ActivityTab; label: string; icon: typeof faMessage; count: number }> = [
    { key: "messages", label: "Messages", icon: faMessage, count: messages.length },
    { key: "logs", label: "Logs", icon: faRectangleList, count: logs.length },
  ];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = activeTab === "messages" ? "logs" : "messages";
    setActiveTab(next);
    document.getElementById(`activity-tab-${next}`)?.focus();
  };

  return (
    <div className="activity">
      <div className="activity-tabs" role="tablist" aria-label="Activity">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            id={`activity-tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls={`activity-panel-${tab.key}`}
            tabIndex={activeTab === tab.key ? 0 : -1}
            className={`activity-tab ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
            onKeyDown={handleKeyDown}
          >
            <FontAwesomeIcon icon={tab.icon} />
            {tab.label}
            <span className="activity-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>
      <div
        id="activity-panel-messages"
        role="tabpanel"
        aria-labelledby="activity-tab-messages"
        className="activity-panel"
        hidden={activeTab !== "messages"}
      >
        <MessagePanel messages={messages} subscriptionCount={subscriptionCount} onClear={onClearMessages} />
      </div>
      <div
        id="activity-panel-logs"
        role="tabpanel"
        aria-labelledby="activity-tab-logs"
        className="activity-panel"
        hidden={activeTab !== "logs"}
      >
        <LogPanel logs={logs} onClear={onClearLogs} />
      </div>
    </div>
  );
}
