import { Navigate, useLocation, useNavigate } from "react-router";
import { formatClock } from "../../app/format";
import type { Ambiance, RoutineKind, Zone } from "../../domain/types";
import { KIND_LABELS, ZONE_LABELS } from "../../domain/zones";
import { Button } from "../../ui/Button";
import { IconCheck } from "../../ui/icons";
import "./session.css";

export interface SessionSummary {
  elapsedSec: number;
  done: number;
  total: number;
  kind: RoutineKind;
  zone?: Zone;
  ambiance: Ambiance;
}

export default function SessionEndPage() {
  const summary = useLocation().state as SessionSummary | null;
  const navigate = useNavigate();
  if (!summary) return <Navigate to="/" replace />;

  const line = [
    KIND_LABELS[summary.kind],
    ...(summary.zone ? [ZONE_LABELS[summary.zone].toLowerCase()] : []),
    summary.ambiance === "morning" ? "matin" : "soir",
  ].join(" · ");

  return (
    <div className="session-end">
      <main className="session-end-main">
        <div className="session-end-head">
          <span className="session-end-halo">
            <span className="session-end-check">
              <IconCheck size={40} />
            </span>
          </span>
          <h1 className="t-titre-ecran">Séance terminée</h1>
          <p className="t-corps session-end-line">{line}</p>
        </div>
        <dl className="session-end-stats">
          <div className="session-end-stat">
            <dt className="t-secondaire">durée</dt>
            <dd>{formatClock(summary.elapsedSec)}</dd>
          </div>
          <div className="session-end-stat">
            <dt className="t-secondaire">exercices faits</dt>
            <dd>
              {summary.done} / {summary.total}
            </dd>
          </div>
        </dl>
        {summary.done >= 1 && (
          <p className="t-secondaire session-end-saved">
            <IconCheck size={18} />
            Enregistrée dans tes progrès
          </p>
        )}
      </main>
      <Button onClick={() => navigate("/")}>Retour à l'accueil</Button>
    </div>
  );
}
