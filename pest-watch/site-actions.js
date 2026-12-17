// Registers Gona Pest Watch's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./app.js";
import { PestBoard } from "./board.js";

const NO_ARGS = { type: "object", properties: {}, additionalProperties: false };

export const REPORT_SCHEMA = {
  type: "object", additionalProperties: false, required: ["crop", "problem_id", "place"],
  properties: {
    crop: { type: "string", maxLength: 40, description: "The crop, such as maize, tomato or cassava." },
    problem_id: { type: "string", enum: PestBoard.problemIds(), description: "The problem_id of the likely problem from the Gona crop guide." },
    place: { type: "string", minLength: 2, maxLength: 60, description: "The nearest town or LGA, such as Zaria or Giwa." },
  },
};

export class SiteActions {
  static registerActions(actions) {
    for (const def of SiteActions.definitions()) actions.register(def);
  }

  // board: the board the actions act on (App.page here; a fresh board in the bridge).
  static definitions(board = App.page) {
    return [
      {
        name: "get_watch_state",
        description: "Read the board's facts: that it is a demo board, what it covers, how reports work, today's date in Nigeria, how many farmers reported each problem in the last 14 days, the latest reports, this board's page link, and the reports made in this browser. Changes nothing.",
        effect: "read",
        inputSchema: NO_ARGS,
        execute: () => board.getState(),
      },
      {
        name: "reports_near",
        description: "Find reports near a Nigerian town in the last days, optionally for one crop or one problem_id from the Gona crop guide. Returns a one-line summary, the reports with their distance in km, date and number of farmers, and the demo notice. Also shows them on the page. Changes nothing else.",
        effect: "read",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["place"],
          properties: {
            place: { type: "string", minLength: 2, maxLength: 60, description: "Town or LGA, such as Zaria or Funtua." },
            crop: { type: "string", maxLength: 40, description: "Optional crop, such as maize." },
            problem_id: { type: "string", maxLength: 60, description: "Optional problem_id from the Gona crop guide, such as fall-armyworm." },
            days: { type: "integer", minimum: 1, maximum: 30, description: "Optional. How many days back to look. Default 14." },
          },
        },
        execute: (a) => board.reportsNear(a),
      },
      {
        name: "add_report",
        description: "Call it only when the visitor asks to report a case. Adds a report to this board from this browser: crop, likely problem and nearest town, with no name or phone number. The visitor can remove it. Returns the reference and how many other farmers nearby reported the same problem, or ok false with the board's reason.",
        effect: "write",
        inputSchema: REPORT_SCHEMA,
        execute: (a) => board.addReport(a),
      },
      {
        name: "remove_report",
        description: "Remove a report made in this browser, by its reference such as R-K3Z9P.",
        effect: "write",
        inputSchema: {
          type: "object", additionalProperties: false, required: ["id"],
          properties: { id: { type: "string", maxLength: 20, description: "The report reference." } },
        },
        execute: (a) => board.removeReport(a),
      },
    ];
  }
}

export const registerActions = SiteActions.registerActions;
