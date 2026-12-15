"use client";

import { useMemo, useState } from "react";
import { Button, Empty, Select } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEraser, faRectangleList } from "@fortawesome/free-solid-svg-icons";
import type { MqttLogEntry, MqttLogLevel } from "@/types/mqtt";

type LogKind = "sub" | "pub" | "msg" | "conn" | "info" | "debug" | "warn" | "error";

const KIND_LABELS: Record<LogKind, string> = {
  sub: "SUB",
  pub: "PUB",
  msg: "MSG",
  conn: "CONN",
  info: "INFO",
  debug: "DEBUG",
  warn: "WARN",
  error: "ERROR",
};

/** Picks a short badge for a log entry from its level and message. */
function logKind(entry: MqttLogEntry): LogKind {
  if (entry.level === "error") return "error";
  const text = entry.message.toLowerCase();
  if (/^((re|un)?subscribed|saved subscription|removed saved subscription)\b/.test(text)) return "sub";
  if (/^published/.test(text)) return "pub";
  if (/^message received/.test(text)) return "msg";
  if (/connect|broker connection/.test(text)) return "conn";
  if (entry.level === "warning") return "warn";
  return entry.level === "debug" ? "debug" : "info";
}

const LEVEL_OPTIONS: Array<{ label: string; value: "all" | MqttLogLevel }> = [
  { label: "All levels", value: "all" },
  { label: "Debug", value: "debug" },
  { label: "Info", value: "info" },
  { label: "Warning", value: "warning" },
  { label: "Error", value: "error" },
];

export function LogPanel({
  logs,
  onClear,
}: {
  logs: MqttLogEntry[];
  onClear: () => void;
}) {
  const [level, setLevel] = useState<"all" | MqttLogLevel>("all");
  const filteredLogs = useMemo(
    () => (level === "all" ? logs : logs.filter((entry) => entry.level === level)),
    [level, logs],
  );

  return (
    <div className="feed">
      <div className="feed-head">
        <div className="feed-title">
          <div>
            <h3>Connection logs</h3>
            <p>Session events and subscription updates</p>
          </div>
        </div>
        <div className="feed-actions">
          <Select
            aria-label="Filter logs by level"
            className="level-select"
            value={level}
            onChange={setLevel}
            options={LEVEL_OPTIONS}
          />
          <Button
            icon={<FontAwesomeIcon icon={faEraser} />}
            disabled={!logs.length}
            onClick={onClear}
          >
            Clear
          </Button>
        </div>
      </div>
      <div className="feed-scroll" tabIndex={0} aria-label="Connection log list">
        {filteredLogs.length === 0 ? (
          <Empty
            className="feed-empty"
            image={<FontAwesomeIcon icon={faRectangleList} />}
            description={
              <>
                <strong>{logs.length ? "No matching logs" : "No logs yet"}</strong>
                <span>
                  {logs.length
                    ? "Choose another level to see more entries."
                    : "Connection and subscription events will appear here."}
                </span>
              </>
            }
          />
        ) : (
          <ol className="log-table">
            {filteredLogs.map((entry) => {
              const kind = logKind(entry);
              return (
                <li key={entry.id} className="log-row">
                  <time className="log-time">{entry.createdAt}</time>
                  <span className={`log-badge log-badge-${kind}`}>{KIND_LABELS[kind]}</span>
                  <span className="log-message">
                    {entry.message}
                    {entry.details && <span className="log-details">{entry.details}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
