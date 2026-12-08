import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";

// jsdom belum punya showModal/close pada <dialog>. showModal meniru browser:
// fokus pindah ke elemen pertama yang dapat difokus di dalam dialog.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
  this.querySelector<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")?.focus();
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
  this.dispatchEvent(new Event("close"));
};

afterEach(() => cleanup());

// Animasi Motion selesai seketika di tes, jadi kartu yang keluar tidak tertahan di DOM.
MotionGlobalConfig.skipAnimations = true;

// jsdom tidak punya matchMedia; sidebar shadcn (hooks/use-mobile.ts) memanggilnya. Bawaan: bukan ponsel.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
