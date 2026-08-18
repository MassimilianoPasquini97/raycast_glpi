import type * as Types from "@ui/types";
import { GlpiApiClient } from "@api/glpi/main";
import { TicketPatch } from "@api/glpi/types";

/**
 * Change Tickets
 *
 * @param id - Ticket id to modify.
 * @param ticket - Ticket values to modify.
 * @param config - Glpi Server Configs.
 * @param selectedGlpiServer - Current selected glpi server uuid.
 */
export async function EditTicket(
  id: number,
  ticket: TicketPatch,
  config?: Types.GlpiServer[],
  selectedGlpiServer?: string,
): Promise<void> {
  if (!config) throw new Error("Glpi Server Config is undefined");
  if (!selectedGlpiServer) throw new Error("Selected Glpi Server is undefined");

  /* Get Selected Server Config */
  const selectedConfig = config.find((v) => v.uuid === selectedGlpiServer);
  if (!selectedConfig) throw new Error("Can't find current selected server.");

  /* Init Client */
  const client = new GlpiApiClient(selectedConfig.endpoint, selectedConfig.clientid, selectedConfig.clientsecret);

  await client.patchAssistanceTicket(id, ticket);
}
