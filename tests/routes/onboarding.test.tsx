import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route } from "../../src/routes/onboarding";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouter: () => ({ invalidate: vi.fn(), navigate: vi.fn() }),
}));

vi.mock("../../src/api/onboarding/onboardinApi", () => ({
  finishOnboarding: vi.fn().mockRejectedValue(new Error("down")),
}));

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("onboarding route", () => {
  it("keeps the entries when going back and reports a failed finish", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
    const Screen = Route.options.component!;
    render(
      <QueryClientProvider client={client}>
        <Screen />
      </QueryClientProvider>,
    );

    click("Empezar");
    fireEvent.change(screen.getByPlaceholderText("Nombre del workspace..."), { target: { value: "Casa" } });
    fireEvent.click(screen.getByText("Agregar").closest("button")!);
    await screen.findByText("Casa");

    click("Siguiente");
    click("Volver");
    expect(screen.getByText("Casa")).toBeVisible();

    click("Siguiente");
    click("Finalizar");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No pudimos terminar"));
  });
});
