import type * as Types from "@ui/types";
import { ResBodyGetAssistanceTicket } from "@api/glpi/types";
import { GlpiApiClient } from "@api/glpi/main";

/**
 * Get Tickets
 *
 * @param config - Glpi Server Configs.
 * @param selectedGlpiServer - Current selected glpi server uuid.
 * @param filter- Current selected filter.
 *
 * @returns Tickets.
 */
export async function GetTickets(
  filter: string,
  config?: Types.GlpiServer[],
  selectedGlpiServer?: string,
): Promise<ResBodyGetAssistanceTicket> {
  if (!config) throw new Error("Glpi Server Config is undefined");
  if (!selectedGlpiServer) throw new Error("Selected Glpi Server is undefined");

  /* Get Selected Server Config */
  const selectedConfig = config.find((v) => v.uuid === selectedGlpiServer);
  if (!selectedConfig) throw new Error("Can't find current selected server.");

  /* Init Client */
  const client = new GlpiApiClient(selectedConfig.endpoint, selectedConfig.clientid, selectedConfig.clientsecret);

  return await client.getAssistanceTickets(filter, undefined, undefined, "date_mod:desc");
}
