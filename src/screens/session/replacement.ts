import { findReplacement, routineDuration } from "../../domain/generator";
import type { GeneratorContext } from "../../domain/generator";
import type { RoutineItem, RoutineRequest } from "../../domain/types";
import type { SessionState } from "../../session/engine";

/** Exercices de remplacement de l'élément courant, ou `null` s'il n'y en a pas (ou si la séance est finie). */
export function replacementFor(
  state: SessionState,
  request: RoutineRequest,
  ctx: GeneratorContext,
): RoutineItem[] | null {
  if (state.phase === "finished") return null;
  const item = state.items[state.index];
  if (!item) return null;
  const items = findReplacement(
    item,
    { request, items: state.items, totalSec: routineDuration(state.items) },
    ctx,
  );
  return items && items.length > 0 ? items : null;
}
