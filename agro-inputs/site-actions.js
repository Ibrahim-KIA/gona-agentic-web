// Registers Tsiro Agro Inputs' operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./app.js";
import { AgroShop } from "./shop.js";

const NO_ARGS = { type: "object", properties: {}, additionalProperties: false };

export class SiteActions {
  static registerActions(actions) {
    for (const def of SiteActions.definitions()) actions.register(def);
  }

  // shop: the shop the actions act on (App.page here; a fresh shop in the bridge).
  static definitions(shop = App.page) {
    return [
      {
        name: "get_shop_state",
        description: "Read the shop's facts: that it is a demo shop, its area, hours, pickup and payment rules, today's date in Nigeria, the pickup days that can be booked, every product with its price and stock, this shop's page link, and this browser's reservations with their codes. Changes nothing.",
        effect: "read",
        inputSchema: NO_ARGS,
        execute: () => shop.getState(),
      },
      {
        name: "find_inputs",
        description: "Search the stock for what a farmer needs: a pest or disease name, a crop guide problem_id such as fall-armyworm, or a product type such as storage bags, fungicide or seed. Returns up to six products with product_id, price and stock, the shop's advice rule and pickup rules. Also shows the results on the page. Changes nothing else.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false,
          properties: {
            need: { type: "string", maxLength: 200, description: "What the farmer needs, in plain words, such as 'something for fall armyworm on maize' or 'storage bags for beans'." },
            problem_id: { type: "string", maxLength: 60, description: "Optional. A problem_id from the Gona crop guide, such as fall-armyworm or tuta-absoluta." },
          },
        },
        execute: (a) => shop.findInputs(a),
      },
      {
        name: "get_product",
        description: "Read one product by its product_id: name, type, unit, price, stock and the problems it helps with. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["product_id"],
          properties: { product_id: { type: "string", enum: AgroShop.productIds(), description: "A product_id from find_inputs or get_shop_state." } },
        },
        execute: (a) => shop.getProduct(a.product_id),
      },
      {
        name: "reserve_for_pickup",
        description: "Reserve one product for the visitor to collect and pay for at the shop. Call get_shop_state first for the product_id, the stock and the pickup days. The browser asks the visitor to confirm. Returns the reservation code, the item, the total and when to collect, or ok false with the shop's reason.",
        effect: "irreversible",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["product_id", "quantity", "pickup_day", "first_name"],
          properties: {
            product_id: { type: "string", enum: AgroShop.productIds(), description: "The product_id." },
            quantity: { type: "integer", minimum: 1, maximum: 20, description: "How many units, as the product's unit says." },
            pickup_day: { type: "string", format: "date", description: "The pickup day as YYYY-MM-DD, one of the pickup_days in get_shop_state." },
            first_name: { type: "string", minLength: 1, maxLength: 40, description: "The first name the visitor gave to hold the reservation under." },
          },
        },
        execute: (a) => shop.reserveForPickup(a),
      },
      {
        name: "cancel_pickup",
        description: "Cancel a reservation made in this browser, by its code such as TS-7KQM. The items go back on sale. Returns ok false if no reservation in this browser has that code.",
        effect: "write",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["code"],
          properties: { code: { type: "string", minLength: 7, maxLength: 7, description: "The reservation code." } },
        },
        execute: (a) => shop.cancelPickup(a),
      },
    ];
  }
}

export const registerActions = SiteActions.registerActions;
