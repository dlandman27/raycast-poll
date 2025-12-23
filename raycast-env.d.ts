/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `poll` command */
  export type Poll = ExtensionPreferences & {}
  /** Preferences accessible in the `previous-polls` command */
  export type PreviousPolls = ExtensionPreferences & {
  /** Max Polls to Show - Maximum number of previous polls to display (default: 50) */
  "maxPolls": string
}
}

declare namespace Arguments {
  /** Arguments passed to the `poll` command */
  export type Poll = {}
  /** Arguments passed to the `previous-polls` command */
  export type PreviousPolls = {}
}

