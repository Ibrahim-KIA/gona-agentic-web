// The reads Gona Farm Desk shares with other agent websites. Each runs here, in a hidden
// frame on this site's origin, with this site's own code. They return only what the
// public page shows (the crop guide and a public forecast), so every site may call them.
// Nothing here can see a visitor's notebook.
import { FarmDesk } from "../app.js";
import { SiteActions } from "../site-actions.js";

const SHARED = ["diagnose_crop_problem", "get_problem_details", "farm_weather"];

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    // Same names, descriptions and inputs as the page's own actions, but run on a desk
    // with no notebook that shows nothing on any page.
    const desk = new FarmDesk({ storage: null });
    for (const def of SiteActions.definitions(desk)) {
      if (SHARED.includes(def.name)) actions.register({ ...def, availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE });
    }
  }
}

export const registerActions = BridgeActions.registerActions;
