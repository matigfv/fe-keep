import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App as AntdApp } from "antd";
import { SettingConnections } from "../src/components/settings/SettingConnections";

const create = vi.fn((_name: string, options: { onSuccess: (created: { key: string }) => void }) =>
  options.onSuccess({ key: "key_secret" }),
);

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock("../src/hooks/useConnections", () => ({
  useConnections: () => ({ data: [], isLoading: false, isError: false }),
  useCreateConnection: () => ({ mutate: create, isPending: false }),
  useRevokeConnection: () => ({}),
  useUnshareFromConnection: () => ({}),
}));

describe("SettingConnections", () => {
  it("creates a connection and shows its key", async () => {
    render(
      <AntdApp>
        <SettingConnections />
      </AntdApp>,
    );

    await userEvent.type(screen.getByRole("textbox"), " Movements {Enter}");

    expect(create).toHaveBeenCalledWith("Movements", expect.anything());
    expect(await screen.findByText("key_secret")).toBeInTheDocument();
  });
});
