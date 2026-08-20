import { GlpiApiClient } from "@api/glpi/main";
import { Ticket } from "@api/glpi/types";
import { Action, ActionPanel, Form, Icon, showToast, Toast, useNavigation } from "@raycast/api";
import { FormValidation, showFailureToast, useForm } from "@raycast/utils";
import { glpiIconTicketStatus } from "@ui/components/icons/glpi";
import { glpiTitleTicketStatus } from "@ui/components/titles/glpi";
import type * as Types from "@ui/types";
import * as React from "react";

interface Props {
  config: Types.GlpiServer;
  ticket: Ticket;
}

interface FormData {
  /**
   * Followup Content.
   */
  content: string;

  /**
   * Ticket New Status.
   */
  newStatus: string;

  /**
   * Followup Is Provate.
   */
  isPrivate: boolean;

  /**
   * Ticket Assign to current user.
   */
  assignToCurrentUser?: boolean;
}

export default function FollowupForm({ config, ticket }: Props): React.ReactElement {
  /* Raycast */
  const { pop } = useNavigation();

  /* UI */
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  /**
   * Submit form function.
   *
   * @param value - Form data.
   */
  const Submit = React.useCallback(
    async (value: FormData) => {
      if (isLoading) return;

      /* Followup can't be added on solved or closed ticket */
      if (Number(ticket.status.id) >= 5) {
        const statusText: Record<number, string> = {
          5: "Solved",
          6: "Closed",
        };
        await showToast({
          style: Toast.Style.Failure,
          title: `Followup can't be added on ${statusText[Number(value.newStatus)]} ticket.`,
        });
        return;
      }

      /* Set Loading */
      setIsLoading(true);

      /* Init client */
      const client = new GlpiApiClient(config.endpoint, config.clientid, config.clientsecret);

      try {
        /* Assign ticket if requested */
        if (value.assignToCurrentUser) {
          const session = await client.getSession();

          /* Skip if allready assigned */
          if (ticket.team.findIndex((v) => v.role === "assigned" && v.id === session.user_id) < 0)
            await client.postAssistanceTicketTeamMember(ticket.id, {
              type: "User",
              role: "assigned",
              id: session.user_id,
            });
        }

        /* Post Followup */
        await client.postAssistanceTicketTimelineFollowup(ticket.id, {
          content: value.content,
          is_private: value.isPrivate,
        });

        /* Change status if requested */
        const newStatus = Number(value.newStatus);
        if (newStatus !== ticket.status.id) {
          await client.patchAssistanceTicket(ticket.id, { status: { id: newStatus } });
        }
      } catch (e) {
        const error = e instanceof Error ? e : new Error("Unknown error creating followup", { cause: e });
        await showFailureToast(error);
      }

      /* Set Loading */
      setIsLoading(false);
      pop();
    },
    [config, ticket],
  );

  /* Form */
  const { handleSubmit, itemProps } = useForm<FormData>({
    onSubmit: Submit,
    initialValues: {
      newStatus: String(ticket.status.id),
      isPrivate: false,
      assignToCurrentUser: false,
    },
    validation: {
      content: FormValidation.Required,
      newStatus: FormValidation.Required,
      isPrivate: FormValidation.Required,
      assignToCurrentUser: FormValidation.Required,
    },
  });

  /* <ActionPanel> */
  const actionPanel = React.useMemo(() => {
    if (isLoading) return <ActionPanel />;
    return (
      <ActionPanel>
        <Action.SubmitForm title="Answer" icon={Icon.SpeechBubble} onSubmit={handleSubmit} />
      </ActionPanel>
    );
  }, [isLoading, handleSubmit]);

  return (
    <Form actions={actionPanel} isLoading={isLoading}>
      <Form.Description text={`Ticket #${ticket.id} - ${ticket.name}`} />
      <Form.TextArea title="Message" enableMarkdown={true} autoFocus={true} {...itemProps.content} />
      <Form.Dropdown title="Status" {...itemProps.newStatus}>
        {Object.entries(glpiTitleTicketStatus).map(([k, v]) => (
          <Form.Dropdown.Item key={v} title={v} value={String(k)} icon={glpiIconTicketStatus[Number(k)]} />
        ))}
      </Form.Dropdown>
      <Form.Checkbox label="Private" {...itemProps.isPrivate} />
      <Form.Checkbox label="Assign to Me" {...itemProps.assignToCurrentUser} />
    </Form>
  );
}
