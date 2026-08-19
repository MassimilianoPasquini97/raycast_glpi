import * as React from "react";
import type * as Types from "@ui/types";
import * as Context from "@ui/context";
import { Followup, Ticket } from "@api/glpi/types";
import { Action, ActionPanel, Detail, Icon } from "@raycast/api";
import { ActionRefresh, ActionToggleDetail } from "@ui/components/actions/common";

interface Props {
  config: Types.GlpiServer;
  ticket: Ticket;
  revalidateFolloups: () => void;
  followup?: Followup;
}

export default function ActionFollowup({ config, ticket, revalidateFolloups, followup }: Props): React.JSX.Element {
  /* Context */
  const ctxShowDetail = React.useContext(Context.showDetail);

  const url = React.useMemo(() => {
    return new URL(`/front/ticket.form.php?id=${ticket.id}`, config.endpoint);
  }, [config]);

  if (!followup)
    return (
      <ActionPanel>
        <ActionPanel.Section title="Followups">
          <ActionRefresh onAction={revalidateFolloups} />
        </ActionPanel.Section>
      </ActionPanel>
    );

  return (
    <ActionPanel>
      <ActionPanel.Section title="Followups">
        <Action.Push
          title="Show Content"
          icon={Icon.Document}
          target={<Detail navigationTitle={`#${ticket.id} - ${ticket.name}`} markdown={followup.item.content} />}
        />
        {url && <Action.OpenInBrowser title="Open in Browser" url={url.href} />}
        {ctxShowDetail.setShowDetail && (
          <ActionToggleDetail showDetail={ctxShowDetail.showDetail} setShowDetail={ctxShowDetail.setShowDetail} />
        )}
        <ActionRefresh onAction={revalidateFolloups} />
      </ActionPanel.Section>
    </ActionPanel>
  );
}
