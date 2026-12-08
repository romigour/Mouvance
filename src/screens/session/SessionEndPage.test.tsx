import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import SessionEndPage from "./SessionEndPage";
import type { SessionSummary } from "./SessionEndPage";

function setup(state?: SessionSummary) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/seance/fin", state }]}>
      <Routes>
        <Route path="/seance/fin" element={<SessionEndPage />} />
        <Route path="/" element={<h1>Accueil</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

const summary: SessionSummary = {
  elapsedSec: 605,
  done: 8,
  total: 8,
  kind: "mobility",
  zone: "hips",
  ambiance: "evening",
};

describe("SessionEndPage", () => {
  it("sans résumé, retourne à l’accueil", () => {
    setup();
    expect(
      screen.getByRole("heading", { name: "Accueil" }),
    ).toBeInTheDocument();
  });

  it("affiche la durée et les exercices faits", () => {
    setup(summary);
    expect(
      screen.getByRole("heading", { name: "Séance terminée" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Souplesse · hanches et bassin · soir"),
    ).toBeInTheDocument();
    expect(screen.getByText("10:05")).toBeInTheDocument();
    expect(screen.getByText("8 / 8")).toBeInTheDocument();
    expect(
      screen.getByText("Enregistrée dans tes progrès"),
    ).toBeInTheDocument();
  });

  it("n’annonce pas d’enregistrement sans exercice fait", () => {
    setup({ ...summary, done: 0, zone: undefined, ambiance: "morning" });
    expect(screen.getByText("Souplesse · matin")).toBeInTheDocument();
    expect(
      screen.queryByText("Enregistrée dans tes progrès"),
    ).not.toBeInTheDocument();
  });

  it("« Retour à l’accueil » ramène à l’accueil", () => {
    setup(summary);
    fireEvent.click(screen.getByRole("button", { name: "Retour à l'accueil" }));
    expect(
      screen.getByRole("heading", { name: "Accueil" }),
    ).toBeInTheDocument();
  });
});
