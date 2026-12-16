/**
 * ============================================================================
 * BAGGONA PANCHANGA — XSTATE v5 END-TO-END STORY & COMIC WORKFLOW MACHINE
 * ============================================================================
 * Powered by open-source `xstate` (MIT):
 *   Models the complete deterministic generation pipeline as explicit verified states:
 *     idle -> computingMath -> curatingAgeGender -> synthesizingStoryboard
 *          -> validatingTruth (Zod) -> generatingPdf -> completed | failed
 *
 * Exposes `runComicWorkflowActor` & localized stage descriptions so both UI
 * animations and batch callers share one crystal-clear state machine.
 */

import { assign, createActor, setup } from "xstate";
import type { ComicTruthValidationReport } from "./comicTruthValidator";
import type { ComicBookSpec, ComicGenerationProgress } from "./types";

export interface ComicWorkflowContext {
  progress: number;
  stage: string;
  detail: string;
  book: ComicBookSpec | null;
  validation: ComicTruthValidationReport | null;
  errorMessage: string | null;
}

export type ComicWorkflowEvent =
  | { type: "START"; stage: string; detail?: string }
  | { type: "MATH_READY"; detail: string; progress?: number; stage?: string }
  | { type: "CURATING_CHAPTERS"; detail: string; progress?: number; stage?: string }
  | { type: "STORY_SYNTHESIS"; detail: string; progress?: number; stage?: string }
  | { type: "VALIDATE_TRUTH"; book: ComicBookSpec; validation: ComicTruthValidationReport }
  | { type: "PDF_PROGRESS"; progress: number; stage: string; detail?: string }
  | { type: "COMPLETE"; stage: string; detail?: string }
  | { type: "FAIL"; message: string }
  | { type: "RESET" };

const INITIAL_CONTEXT: ComicWorkflowContext = {
  progress: 0,
  stage: "Ready",
  detail: "",
  book: null,
  validation: null,
  errorMessage: null,
};

export const comicWorkflowMachine = setup({
  types: {
    context: {} as ComicWorkflowContext,
    events: {} as ComicWorkflowEvent,
  },
}).createMachine({
  id: "baggonaComicWorkflow",
  initial: "idle",
  context: INITIAL_CONTEXT,
  states: {
    idle: {
      on: {
        START: {
          target: "computingMath",
          actions: assign({
            progress: 4,
            stage: ({ event }) => event.stage,
            detail: ({ event }) => event.detail ?? "",
            errorMessage: null,
          }),
        },
      },
    },
    computingMath: {
      on: {
        MATH_READY: {
          target: "curatingAgeGender",
          actions: assign({
            progress: ({ event }) => event.progress ?? 20,
            stage: ({ event, context }) => event.stage ?? context.stage,
            detail: ({ event }) => event.detail,
          }),
        },
        FAIL: {
          target: "failed",
          actions: assign({ errorMessage: ({ event }) => event.message }),
        },
      },
    },
    curatingAgeGender: {
      on: {
        CURATING_CHAPTERS: {
          target: "synthesizingStoryboard",
          actions: assign({
            progress: ({ event }) => event.progress ?? 36,
            stage: ({ event, context }) => event.stage ?? context.stage,
            detail: ({ event }) => event.detail,
          }),
        },
        STORY_SYNTHESIS: {
          target: "synthesizingStoryboard",
          actions: assign({
            progress: ({ event }) => event.progress ?? 46,
            stage: ({ event, context }) => event.stage ?? context.stage,
            detail: ({ event }) => event.detail,
          }),
        },
        VALIDATE_TRUTH: {
          target: "validatingTruth",
          actions: assign({
            progress: 70,
            book: ({ event }) => event.book,
            validation: ({ event }) => event.validation,
            detail: ({ event }) => event.validation.badgeLabel,
          }),
        },
      },
    },
    synthesizingStoryboard: {
      on: {
        STORY_SYNTHESIS: {
          actions: assign({
            progress: ({ event }) => event.progress ?? 52,
            stage: ({ event, context }) => event.stage ?? context.stage,
            detail: ({ event }) => event.detail,
          }),
        },
        VALIDATE_TRUTH: {
          target: "validatingTruth",
          actions: assign({
            progress: 70,
            book: ({ event }) => event.book,
            validation: ({ event }) => event.validation,
            detail: ({ event }) => event.validation.badgeLabel,
          }),
        },
        FAIL: {
          target: "failed",
          actions: assign({ errorMessage: ({ event }) => event.message }),
        },
      },
    },
    validatingTruth: {
      on: {
        PDF_PROGRESS: {
          target: "renderingPdf",
          actions: assign({
            progress: ({ event }) => event.progress,
            stage: ({ event }) => event.stage,
            detail: ({ event }) => event.detail ?? "",
          }),
        },
        COMPLETE: {
          target: "completed",
          actions: assign({
            progress: 100,
            stage: ({ event }) => event.stage,
            detail: ({ event }) => event.detail ?? "",
          }),
        },
      },
    },
    renderingPdf: {
      on: {
        PDF_PROGRESS: {
          actions: assign({
            progress: ({ event }) => event.progress,
            stage: ({ event }) => event.stage,
            detail: ({ event }) => event.detail ?? "",
          }),
        },
        COMPLETE: {
          target: "completed",
          actions: assign({
            progress: 100,
            stage: ({ event }) => event.stage,
            detail: ({ event }) => event.detail ?? "",
          }),
        },
        FAIL: {
          target: "failed",
          actions: assign({ errorMessage: ({ event }) => event.message }),
        },
      },
    },
    completed: {
      on: {
        RESET: { target: "idle", actions: assign(() => INITIAL_CONTEXT) },
      },
    },
    failed: {
      on: {
        RESET: { target: "idle", actions: assign(() => INITIAL_CONTEXT) },
      },
    },
  },
});

export function createComicWorkflowActor(onUpdate?: (prog: ComicGenerationProgress) => void) {
  const actor = createActor(comicWorkflowMachine);
  if (onUpdate) {
    actor.subscribe((snap) => {
      const val = snap.value;
      const phase: ComicGenerationProgress["phase"] =
        val === "computingMath" || val === "curatingAgeGender"
          ? "astro"
          : val === "synthesizingStoryboard" || val === "validatingTruth"
            ? "storyboard"
            : val === "renderingPdf"
              ? "pdf"
              : val === "completed"
                ? "done"
                : "comic";
      onUpdate({
        progress: snap.context.progress,
        stage: snap.context.stage,
        detail: snap.context.detail,
        phase,
      });
    });
  }
  actor.start();
  return actor;
}
