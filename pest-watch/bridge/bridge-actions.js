// What Gona Pest Watch shares with other agent websites. The reads run here, in a hidden
// frame on this site's origin, on a fresh board with no reports from any browser: only
// the public demo reports, so every site may call them. The one shared write,
// submit_report, opens this board's own window, where the visitor checks the report and
// confirms it; only the partner sites in CONFIG.reportCallers may ask for it.
import { PestBoard } from "../board.js";
import { BOARD } from "../data.js";
import { CONFIG } from "../config.js";
import { SiteActions } from "../site-actions.js";
import { ReportWindow } from "./report-window.js";

const SHARED_READS = ["get_watch_state", "reports_near"];

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    BOARD.page_link = CONFIG.siteUrl + "/";
    const board = new PestBoard({ storage: null });
    board.getState = () => board.publicState();
    for (const def of SiteActions.definitions(board)) {
      if (SHARED_READS.includes(def.name)) actions.register({ ...def, availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE });
    }
    actions.register(ReportWindow.definition());
  }
}

export const registerActions = BridgeActions.registerActions;
