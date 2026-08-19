import * as React from "react";
import { Action, Icon, Keyboard } from "@raycast/api";

interface ActionRefreshProps {
  onAction: () => void,
}

export function ActionRefresh({ onAction }: ActionRefreshProps): React.JSX.Element {
  return (
    <Action
      title="Refresh"
      icon={Icon.Repeat}
      shortcut={Keyboard.Shortcut.Common.Refresh}
      onAction={onAction}
    />
  )
}
