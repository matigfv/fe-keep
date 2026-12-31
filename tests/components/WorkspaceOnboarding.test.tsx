import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkspaceOnboarding from "../../src/components/onboarding/WorkspaceOnboarding";

vi.mock("../../src/hooks/useWorkspaces", () => ({
  useWorkspaces: () => ({ data: [{ workspaceId: 1, workspaceName: "Familia" }] }),
}));

describe("WorkspaceOnboarding", () => {
  it("does not add a name that already exists", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<WorkspaceOnboarding initialValues={{}} onNext={onNext} />);

    await user.type(screen.getByRole("textbox"), "familia{Enter}");

    expect(await screen.findByText("Ya tenés un workspace con ese nombre")).toBeInTheDocument();
    expect(screen.getAllByText(/^familia$/i)).toHaveLength(1);
  });

  it("includes a typed name that was not added yet", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<WorkspaceOnboarding initialValues={{}} onNext={onNext} />);

    await user.type(screen.getByRole("textbox"), "Trabajo");
    await user.click(screen.getByText("Siguiente"));

    await vi.waitFor(() =>
      expect(onNext).toHaveBeenCalledWith({ existingDefaultWorkspaceId: 1, workspacesToAdd: ["Trabajo"] }),
    );
  });

  it("stays on the step when the typed name is invalid", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<WorkspaceOnboarding initialValues={{}} onNext={onNext} />);

    await user.type(screen.getByRole("textbox"), "Casa!");
    await user.click(screen.getByText("Siguiente"));

    expect(await screen.findByText(/Solo se permiten letras/)).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
  });
});
