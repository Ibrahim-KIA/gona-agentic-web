// The write Gona Pest Watch shares with other agent sites: sending a pest report.
// bridge-actions.js registers it.
//
// A partner's report is made in a window on this site that the visitor sees, not in the
// partner's page. This module shows there what the report will say and an optional note
// field, with the site's stylesheet. The calling assistant gets back only the report's
// reference and what was reported, never what the visitor typed.
import { PestBoard } from "../board.js";
import { BOARD } from "../data.js";
import { CONFIG } from "../config.js";
import { REPORT_SCHEMA } from "../site-actions.js";

/**
 * Shares one write, made in one call, with the rules the page's own form uses.
 *
 * The window's board uses this site's storage, so a confirmed report also shows on the
 * board's page in this browser. A real board would send it to its own server in submit.
 */
export class ReportWindow {
  /**
   * The sites allowed to send a report, as exact origins with the port. Never "*".
   */
  static CALLERS = CONFIG.reportCallers;

  /**
   * The visitor's own words, which the agents never see. Optional.
   */
  static FIELDS = [
    {
      name: "note",
      label: "Anything else you saw (optional, no names or phone numbers)",
      type: "text",
      autocomplete: "off",
      maxLength: 200,
      required: false,
    },
  ];

  static SITE_NAME = BOARD.name;

  static CONFIRM_LABEL = "Send this report";

  /**
   * Describe the shared write.
   *
   * :return: The action definition.
   */
  static definition() {
    return {
      // The page has its own add_report; partners use this name.
      name: "submit_report",
      description: "Send a pest or disease report to this board for the visitor, so neighbours and extension workers see it. Give the crop, the problem_id from the Gona crop guide and the nearest town. A window opens on this site, where the visitor checks the report and can add a note, so never ask for a note, a name or a phone number. It returns only once the visitor has confirmed or cancelled there: with ok true, the report is saved and the window has closed. Returns the reference, what was reported and how many other farmers nearby reported the same problem, or ok false with the board's reason, such as the visitor cancelling.",
      // The visitor can remove the report on the board's page, so it is a write.
      effect: "write",
      availability: "bridge",
      callerOrigins: ReportWindow.CALLERS,
      confirmsInWindow: true,
      inputSchema: REPORT_SCHEMA,
      execute: ReportWindow.start,
    };
  }

  /**
   * Check the request with the site's rules, then ask the visitor in this window.
   *
   * :param args: The validated request.
   * :param context: The bridge's call details, with the calling site's origin.
   * :return: A refusal now, or a promise of the result or the visitor's cancel.
   */
  static start(args, context) {
    const store = new PestBoard();
    // A request the site would refuse gets no form, only the site's reason.
    const problem = store.problem(args);
    if (problem) {
      return {
        ok: false,
        reason: problem,
      };
    }
    const state = {
      store: store,
      request: args,
      caller: ReportWindow.hostOf(context?.callerOrigin),
      done: false,
    };
    return new Promise(ReportWindow.showForm.bind(null, state));
  }

  /**
   * Show what will happen and the details form, and wait for the visitor.
   *
   * :param state: The store, the request, the caller and whether the form is done.
   * :param resolve: Resolves the action with its result.
   */
  static showForm(state, resolve) {
    state.resolve = resolve;
    document.title = ReportWindow.SITE_NAME;
    ReportWindow.addStyles();
    const box = ReportWindow.element("main", "");
    box.append(
      ReportWindow.intro(state),
      ReportWindow.summaryCard(state),
      ReportWindow.form(state, box),
    );
    document.body.append(ReportWindow.header(), box);
    state.form.elements[ReportWindow.FIELDS[0].name].focus();
  }

  /**
   * Add the site's stylesheet to the page head.
   */
  static addStyles() {
    // Resolved from this module, so the bridge page's own location does not matter.
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("../styles.css", import.meta.url).href;
    document.head.append(sheet);
  }

  /**
   * Make the site's header, with its name, so the visitor sees whose window this is.
   *
   * :return: The header element.
   */
  static header() {
    const header = document.createElement("header");
    header.append(ReportWindow.element("span", ReportWindow.SITE_NAME, "brand"));
    return header;
  }

  /**
   * Say which site asked for this, and where the visitor's details go.
   *
   * :param state: The window's state, with the caller's host.
   * :return: The intro section.
   */
  static intro(state) {
    const intro = ReportWindow.element("section", "", "intro");
    intro.append(
      ReportWindow.element("h1", "Send this pest report?"),
      ReportWindow.element("p", `The assistant on ${state.caller} asked us to add this report to the board for you. Check it here. When you confirm, its chat gets the reference and what was reported, not your note.`),
    );
    return intro;
  }

  /**
   * Show what will happen and what it costs, with the site's own terms.
   *
   * :param state: The window's state, with the store and the request.
   * :return: The summary section.
   */
  static summaryCard(state) {
    const card = ReportWindow.element("section", "", "panel");
    card.setAttribute("aria-label", "What you are confirming");
    for (const line of state.store.summaryLines(state.request)) {
      card.append(ReportWindow.element("p", line));
    }
    return card;
  }

  /**
   * Make the details form, with the confirm button and Cancel.
   *
   * :param state: The window's state. The form and its error lines are stored on it.
   * :param box: The window's content, replaced once the visitor confirms or cancels.
   * :return: The form.
   */
  static form(state, box) {
    const form = ReportWindow.element("form", "", "panel");
    form.noValidate = true;
    state.form = form;
    state.messages = {};
    // A problem with the request itself, found when the visitor confirms, shows first.
    state.messages.request = ReportWindow.message("request");
    state.messages.request.setAttribute("role", "alert");
    const fieldset = document.createElement("fieldset");
    fieldset.append(ReportWindow.element("legend", "Your note"));
    for (const field of ReportWindow.FIELDS) {
      fieldset.append(ReportWindow.field(state, field));
    }
    const confirmButton = ReportWindow.element("button", ReportWindow.CONFIRM_LABEL);
    confirmButton.type = "submit";
    const cancelButton = ReportWindow.element("button", "Cancel", "secondary");
    cancelButton.type = "button";
    const actions = ReportWindow.element("div", "", "actions");
    actions.append(confirmButton, cancelButton);
    form.append(state.messages.request, fieldset, actions);
    form.addEventListener("submit", ReportWindow.submit.bind(null, state, box));
    cancelButton.addEventListener("click", ReportWindow.cancel.bind(null, state, box));
    return form;
  }

  /**
   * Make one labelled input with its error line.
   *
   * :param state: The window's state. The field's error line is stored on it.
   * :param field: The field from FIELDS.
   * :return: The field's wrapper.
   */
  static field(state, field) {
    const id = `write-${field.name}`;
    const wrap = ReportWindow.element("div", "", "field");
    const label = ReportWindow.element("label", field.label);
    label.htmlFor = id;
    const input = document.createElement("input");
    input.id = id;
    input.name = field.name;
    input.type = field.type;
    input.autocomplete = field.autocomplete;
    input.maxLength = field.maxLength;
    input.required = field.required !== false;
    state.messages[field.name] = ReportWindow.message(field.name);
    input.setAttribute("aria-describedby", state.messages[field.name].id);
    wrap.append(label, input, state.messages[field.name]);
    return wrap;
  }

  /**
   * Check the details with the site's rules, and make the change when they pass.
   *
   * :param state: The window's state, with the form, the store and the resolver.
   * :param box: The window's content, replaced once the change is made.
   * :param event: The submit event.
   */
  static submit(state, box, event) {
    event.preventDefault();
    if (state.done) {
      return;
    }
    const details = {};
    for (const field of ReportWindow.FIELDS) {
      details[field.name] = state.form.elements[field.name].value;
    }
    // The same check the page's own form runs. A problem with the request itself goes
    // under "request".
    const problem = state.store.problem(state.request);
    const errors = problem ? { request: problem } : {};
    ReportWindow.showErrors(state, errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    // The same call the page's own form makes. A real board sends it to its server.
    const done = state.store.addReport({ ...state.request, note: details.note });
    state.done = true;
    box.replaceChildren(ReportWindow.confirmation(state, done));
    state.resolve(ReportWindow.result(done));
  }

  /**
   * Show each error under its field, mark the field invalid, and focus the first one.
   *
   * :param state: The window's state, with the form and its error lines.
   * :param errors: The store's errors by field name, empty when all is fine.
   */
  static showErrors(state, errors) {
    let first = null;
    for (const name of Object.keys(state.messages)) {
      const text = errors[name] || "";
      state.messages[name].textContent = text;
      state.messages[name].hidden = !text;
      const input = state.form.elements[name];
      if (input) {
        input.setAttribute("aria-invalid", text ? "true" : "false");
        if (text && !first) {
          first = input;
        }
      }
    }
    first?.focus();
  }

  /**
   * Show the result in this window: the reference and what was reported.
   *
   * :param state: The window's state, with the caller's host.
   * :param done: The store's result, with its reference.
   * :return: The confirmation section.
   */
  static confirmation(state, done) {
    const box = ReportWindow.element("section", "", "confirmation");
    box.append(
      ReportWindow.element("h2", "Done"),
      ReportWindow.element("p", done.summary),
      ReportWindow.element("p", `Your reference is ${done.reference}. You can remove the report on the board's page.`),
      ReportWindow.element("p", `This window closes now. The chat on ${state.caller} shows the reference too.`),
    );
    return box;
  }

  /**
   * End the action without a change, after the visitor clicks Cancel.
   *
   * :param state: The resolver, the caller's host and whether the form is done.
   * :param box: The window's content.
   */
  static cancel(state, box) {
    if (state.done) {
      return;
    }
    state.done = true;
    const notice = ReportWindow.element("section", "", "panel");
    notice.append(
      ReportWindow.element("h2", "Cancelled"),
      ReportWindow.element("p", `Nothing was done. This window closes now, and the chat on ${state.caller} carries on.`),
    );
    box.replaceChildren(notice);
    state.resolve({
      ok: false,
      reason: "The visitor cancelled in this site's window. Nothing was done.",
    });
  }

  /**
   * Describe the result for the calling assistant. It leaves out what the visitor typed:
   * that stays in this site's window.
   *
   * :param done: The store's result.
   * :return: The reference and what was done.
   */
  static result(done) {
    return {
      ok: true,
      // Never the visitor's note.
      reference: done.reference,
      reported: done.reported,
      others_nearby: done.others_nearby,
      summary: done.summary,
      note: "Done. The visitor checked the report in this site's window, which has now closed.",
    };
  }

  /**
   * Give the host of the calling site, for the window's text.
   *
   * :param origin: The caller's origin from the bridge, if any.
   * :return: The host, or "another site" when the origin is missing or not a URL.
   */
  static hostOf(origin) {
    try {
      return new URL(origin).host;
    } catch {
      return "another site";
    }
  }

  /**
   * Make an element with text and an optional class.
   *
   * :param tag: The tag name.
   * :param text: The text.
   * :param className: The class, or "" for none.
   * :return: The element.
   */
  static element(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  /**
   * Make a hidden error line for one field.
   *
   * :param name: The field's name, for the line's id.
   * :return: The element.
   */
  static message(name) {
    const line = ReportWindow.element("p", "", "field-error");
    line.id = `write-${name}-error`;
    line.hidden = true;
    return line;
  }
}
