import type * as Types from "@ui/types";
import { ResBodyGetAssistanceTicketTimelineFollowup } from "@api/glpi/types";
import { GlpiApiClient } from "@api/glpi/main";

/**
 * Get Followups
 *
 * @param config - Glpis Server Config.
 * @param ticket_id - Ticket id.
 *
 * @returns Followups for given ticket id.
 */
export async function GetFollowups(
  config: Types.GlpiServer,
  ticket_id: number,
): Promise<ResBodyGetAssistanceTicketTimelineFollowup> {
  /* Init Client */
  const client = new GlpiApiClient(config.endpoint, config.clientid, config.clientsecret);
  const followup = await client.getAssistanceTicketTimelineFolloups(ticket_id);

  followup.sort((a, b) => b.item.id - a.item.id);

  return followup;
}
