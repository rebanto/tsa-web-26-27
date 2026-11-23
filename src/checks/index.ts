/**
 * Every check type the site knows about. Import this module (not the files it
 * lists) before validating or rendering checks.
 *
 * To add a section-specific type (e.g. WP4's probe deck): create a file next
 * to this one that calls `registerCheckType`, and add one import line below.
 */
import "./generic";
import "./probe-deck";

export { getCheckType, listCheckTypes } from "../core/contracts/checks";
