"use client";

import { useSyncExternalStore } from "react";
import { getLang, subscribeLang, type Lang } from "./i18n";

/** The current language, re-rendering when it changes. */
export const useLang = () => useSyncExternalStore(subscribeLang, getLang, () => "en" as Lang);
