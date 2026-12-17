// Registers Gona Farm Desk's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Each action wraps a method on App.page, the page object app.js exports, so the
// assistant and the page's own forms share one set of rules.
import { App } from "./app.js";

const NO_ARGS = { type: "object", properties: {}, additionalProperties: false };

export class SiteActions {
  static registerActions(actions) {
    for (const def of SiteActions.definitions()) actions.register(def);
  }

  // page: the desk the actions act on (App.page on this page; a fresh desk in the bridge).
  static definitions(page = App.page) {
    return [
      {
        name: "get_desk_state",
        description: "Read the desk's facts: what it covers, today's date and time in Nigeria, the crops in the guide, the safety note, the partner sites with their links, the Gona Line phone number if set, the farm notebook with its entries and version, and the last check and forecast shown on the page. Changes nothing. Call it before answering about the site, its partners or the notebook.",
        effect: "read",
        inputSchema: NO_ARGS,
        execute: () => page.getState(),
      },
      {
        name: "diagnose_crop_problem",
        description: "Look up the likely causes of a crop problem in the crop guide, from the crop and what the farmer sees. Returns up to three causes ranked by match, with how to check, the cause, what to do and prevention, whether the result is confident, and the next step. Also shows the result on the page. Changes nothing else.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["crop", "symptoms"],
          properties: {
            crop: { type: "string", maxLength: 40, description: "The crop as the visitor named it, such as maize, corn, beans or tomato." },
            symptoms: { type: "string", minLength: 3, maxLength: 600, description: "Everything the visitor described: what they see on which part of the plant, insects, how fast it spreads." },
          },
        },
        execute: (a) => page.diagnose(a.crop, a.symptoms),
      },
      {
        name: "get_problem_details",
        description: "Read one guide entry in full by its problem_id from diagnose_crop_problem: how to check, cause, what to do, prevention and urgency. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["problem_id"],
          properties: { problem_id: { type: "string", enum: page.problemIds(), description: "A problem_id from diagnose_crop_problem." } },
        },
        execute: (a) => page.problemDetails(a.problem_id),
      },
      {
        name: "farm_weather",
        description: "Read the live forecast for a Nigerian town, village or LGA: whether it is safe to spray in the next 12 hours (rain and wind), rain this week for planting or fertiliser, and the next 7 days. Also shows it on the page. Changes nothing else.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["place"],
          properties: { place: { type: "string", minLength: 2, maxLength: 60, description: "Town, village or LGA in Nigeria, such as Zaria or Funtua." } },
        },
        execute: (a) => page.weather(a.place),
      },
      {
        name: "save_to_notebook",
        description: "Call it only when the visitor asks to save or note a case. Saves a crop problem to the farm notebook in this browser (visible on the page; the visitor can remove it). Needs a problem_id from diagnose_crop_problem for that crop. Returns the entry and the notebook, or ok false with a reason.",
        effect: "write",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["crop", "problem_id"],
          properties: {
            crop: { type: "string", maxLength: 40, description: "The crop." },
            problem_id: { type: "string", enum: page.problemIds(), description: "A problem_id from diagnose_crop_problem." },
            place: { type: "string", maxLength: 60, description: "Town or village of the farm, if the visitor gave it." },
            note: { type: "string", maxLength: 200, description: "A short note in the visitor's words, such as what they will do." },
          },
        },
        execute: (a) => page.saveToNotebook(a),
      },
      {
        name: "remove_from_notebook",
        description: "Call it only when the visitor asks to remove a notebook entry. Removes one entry by its id from get_desk_state. Returns the notebook, or ok false with a reason.",
        effect: "write",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["id"],
          properties: { id: { type: "string", maxLength: 40, description: "The entry id from get_desk_state." } },
        },
        execute: (a) => page.removeFromNotebook(a.id),
      },
    ];
  }
}

export const registerActions = SiteActions.registerActions;
