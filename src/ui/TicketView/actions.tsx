import ActionPanelSectionServer from "@ui/components/actions/server";
import { Action, ActionPanel, Detail, Icon, Keyboard } from "@raycast/api";
import * as React from "react";
import * as Context from "@ui/context";
import * as KeyboardCustom from "@ui/keyboard";
import { Ticket } from "@api/glpi/types";
import { glpiIconTicketStatus } from "@ui/components/icons/glpi";
import { glpiTitleTicketStatus } from "@ui/components/titles/glpi";
import { EditTicket } from "@ui/function";
import { showFailureToast } from "@raycast/utils";

interface Props {
  ticket?: Ticket;
}

export default function ActionTicket({ ticket }: Props): React.JSX.Element {
  return (
    <ActionPanel>
      <ActionPanelSectionTicket ticket={ticket} />
      <ActionPanelSectionServer />
    </ActionPanel>
  );
}

function ActionPanelSectionTicket({ ticket }: Props): React.JSX.Element {
  /* Context */
  const ctxGlpiServer = React.useContext(Context.glpiServer);
  const ctxShowDetail = React.useContext(Context.showDetail);

  const url = React.useMemo(() => {
    const server = ctxGlpiServer.glpiServerConfig?.find((v) => v.uuid === ctxGlpiServer.selectedGlpiServer);
    if (!server) return;
    return new URL(`/front/ticket.form.php?id=${ticket?.id}`, server.endpoint);
  }, [ctxGlpiServer, ticket]);

  if (!ticket)
    return (
      <ActionPanel.Section title="Tickets">
        <Action
          title="Refresh"
          icon={Icon.Repeat}
          shortcut={Keyboard.Shortcut.Common.Refresh}
          onAction={() => {
            if (ctxGlpiServer.revalidateData) ctxGlpiServer.revalidateData();
          }}
        />
      </ActionPanel.Section>
    );

  return (
    <ActionPanel.Section title="Tickets">
      <Action.Push
        title="Show Content"
        icon={Icon.Document}
        target={<Detail navigationTitle={`#${ticket?.id} - ${ticket?.name}`} markdown={ticket?.content} />}
      />
      {url && <Action.OpenInBrowser title="Open in Browser" url={url.href} />}
      <Action
        autoFocus={true}
        shortcut={Keyboard.Shortcut.Common.ToggleQuickLook}
        title={ctxShowDetail.showDetail ? "Hide Detail" : "Show Detail"}
        icon={ctxShowDetail.showDetail ? Icon.EyeDisabled : Icon.Eye}
        onAction={() => {
          if (ctxShowDetail.setShowDetail) ctxShowDetail.setShowDetail((v) => !v);
        }}
      />
      <Action
        title="Refresh"
        icon={Icon.Repeat}
        shortcut={Keyboard.Shortcut.Common.Refresh}
        onAction={() => {
          if (ctxGlpiServer.revalidateData) ctxGlpiServer.revalidateData();
        }}
      />
      <ActionTicketChangeStatus ticket={ticket} />
    </ActionPanel.Section>
  );
}

function ActionTicketChangeStatus({ ticket }: Props): React.JSX.Element | undefined {
  /* Context */
  const ctxIsLoading = React.useContext(Context.isLoading);
  const ctxGlpiServer = React.useContext(Context.glpiServer);

  const status = Array.from({ length: 7 }, (_, i) => i);

  const onAction = React.useCallback(
    async (id: number) => {
      if (!ticket) return;

      try {
        await EditTicket(
          ticket.id,
          { status: { id: id } },
          ctxGlpiServer.glpiServerConfig,
          ctxGlpiServer.selectedGlpiServer,
        );
        if (ctxGlpiServer.revalidateData) ctxGlpiServer.revalidateData();
      } catch (e) {
        const error = e instanceof Error ? e : new Error("Error changing ticket status.", { cause: e });
        await showFailureToast(error);
      }
    },
    [ticket, ctxGlpiServer],
  );

  if (ctxIsLoading.isLoading || !ticket) return undefined;

  return (
    <ActionPanel.Submenu title="Change Status" icon={Icon.Pencil} shortcut={KeyboardCustom.ChangeStatus}>
      {status.map((v) => (
        <Action
          key={v}
          title={`${glpiTitleTicketStatus[v]}${v === ticket?.status.id ? " [Current]" : ""}`}
          icon={glpiIconTicketStatus[v]}
          autoFocus={v === ticket?.status.id}
          onAction={() => onAction(v)}
        />
      ))}
    </ActionPanel.Submenu>
  );
}
