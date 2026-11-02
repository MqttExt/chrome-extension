"use client";

import { useState } from "react";
import { Button, Input, Space, Tooltip, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faPen, faSliders, faXmark } from "@fortawesome/free-solid-svg-icons";

export function BrokerWorkspaceHeader({
  brokerId,
  brokerName,
  onRename,
}: {
  brokerId: string;
  brokerName: string;
  onRename: (name: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(brokerName);

  const save = () => {
    const normalized = draftName.trim();
    if (normalized) onRename(normalized);
    else setDraftName(brokerName);
    setEditing(false);
  };

  return (
    <div className="pane-heading" data-broker-id={brokerId}>
      <Space>
        <span className="pane-icon">
          <FontAwesomeIcon icon={faSliders} />
        </span>
        <div className="workspace-title-block">
          <Typography.Text type="secondary">BROKER WORKSPACE</Typography.Text>
          {editing ? (
            <Space.Compact className="workspace-name-editor">
              <Input
                autoFocus
                value={draftName}
                maxLength={48}
                aria-label="Broker name"
                onChange={(event) => setDraftName(event.target.value)}
                onPressEnter={save}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setDraftName(brokerName);
                    setEditing(false);
                  }
                }}
              />
              <Button aria-label="Save broker name" icon={<FontAwesomeIcon icon={faCheck} />} onClick={save} />
              <Button aria-label="Cancel rename" icon={<FontAwesomeIcon icon={faXmark} />} onClick={() => {
                setDraftName(brokerName);
                setEditing(false);
              }} />
            </Space.Compact>
          ) : (
            <Tooltip title="Click to rename broker">
              <button className="workspace-name-button" type="button" onClick={() => setEditing(true)}>
                <Typography.Title level={3}>{brokerName}</Typography.Title>
                <FontAwesomeIcon icon={faPen} />
              </button>
            </Tooltip>
          )}
        </div>
      </Space>
    </div>
  );
}
