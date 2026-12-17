// The reads Tsiro Agro Inputs shares with other agent websites. Each runs here, in a
// hidden frame on this site's origin, on a fresh shop that has no reservations. They
// return only what the public page shows (the catalogue, prices, stock and rules), so
// every site may call them. Reserving is done on this shop's own page.
import { AgroShop } from "../shop.js";
import { SHOP } from "../data.js";
import { CONFIG } from "../config.js";
import { SiteActions } from "../site-actions.js";

const SHARED = ["get_shop_state", "find_inputs", "get_product"];

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    SHOP.page_link = CONFIG.siteUrl + "/";
    const shop = new AgroShop({ storage: null });
    // A caller gets the public facts only, never this browser's reservations.
    shop.getState = () => ({ ...shop.publicState(), reserve_on: "Reservations are made on this shop's own page, at page_link." });
    for (const def of SiteActions.definitions(shop)) {
      if (SHARED.includes(def.name)) actions.register({ ...def, availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE });
    }
  }
}

export const registerActions = BridgeActions.registerActions;
