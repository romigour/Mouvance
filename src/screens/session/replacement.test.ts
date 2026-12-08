import { describe, expect, it } from "vitest";
import { CATALOG } from "../../catalog";
import { generateRoutine } from "../../domain/generator";
import type { RoutineRequest } from "../../domain/types";
import { makeGeneratorContext } from "../../app/routine";
import type { Profile } from "../../domain/types";
import { startSession } from "../../session/engine";
import { replacementFor } from "./replacement";

const profile: Profile = {
  sports: [],
  equipment: ["mat"],
  goals: [],
  voiceEnabled: false,
  endWithBreathing: false,
  createdAt: "2026-12-01T08:00:00.000Z",
};
const request: RoutineRequest = {
  kind: "mobility",
  durationMin: 5,
  ambiance: "morning",
};
const ctx = makeGeneratorContext({ profile, avoided: [], seed: 4 });
const routine = generateRoutine(request, ctx);

describe("replacementFor", () => {
  it("propose un autre exercice pour l’élément courant", () => {
    const state = startSession(routine);
    const items = replacementFor(state, request, ctx);
    expect(items).not.toBeNull();
    expect(items!.length).toBeGreaterThan(0);
    expect(items![0].exerciseId).not.toBe(routine.items[0].exerciseId);
  });

  it("renvoie null sans remplaçant", () => {
    const only = routine.items[0].exerciseId;
    const alone = { ...ctx, catalog: CATALOG.filter((e) => e.id === only) };
    expect(replacementFor(startSession(routine), request, alone)).toBeNull();
  });

  it("renvoie null quand la séance est finie", () => {
    const finished = { ...startSession(routine), phase: "finished" as const };
    expect(replacementFor(finished, request, ctx)).toBeNull();
  });

  it("n’avance pas un exercice évité", () => {
    const state = startSession(routine);
    const first = replacementFor(state, request, ctx)![0].exerciseId;
    const second = replacementFor(state, request, { ...ctx, avoided: [first] });
    expect(second?.[0].exerciseId).not.toBe(first);
  });
});
