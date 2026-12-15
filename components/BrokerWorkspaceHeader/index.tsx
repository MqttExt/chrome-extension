"use client";

import { useState } from "react";
import { Button, Input, Space, Tooltip } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faPen, faXmark } from "@fortawesome/free-solid-svg-icons";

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
      <span className="eyebrow">Broker workspace</span>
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
        <Tooltip title="Click to rename broker" placement="bottomLeft">
          <button className="workspace-name-button" type="button" onClick={() => setEditing(true)}>
            <h2>{brokerName}</h2>
            <FontAwesomeIcon icon={faPen} />
          </button>
        </Tooltip>
      )}
    </div>
  );
}
