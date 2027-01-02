import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileSystemNodeType, type FileSystemNode } from "../../../src/models/FileSystemNode";

const handleActivate = vi.fn();
const handleToggleFavorite = vi.fn((event: { stopPropagation: () => void }) => event.stopPropagation());

vi.mock("../../../src/hooks/useFolderContentActions", () => ({
  useFolderContentActions: () => ({
    isFolder: true,
    menuItems: [],
    handleActivate,
    handleToggleFavorite,
    dragHandlers: {},
    touchHandlers: {},
    dragDepth: 0,
    isTouchDevice: false,
  }),
}));
vi.mock("../../../src/components/files/RenameNodeModal", () => ({ default: () => null }));
vi.mock("../../../src/components/files/FilePreviewModal", () => ({ default: () => null }));
vi.mock("../../../src/components/files/FolderCustomizeModal", () => ({ default: () => null }));
vi.mock("../../../src/components/files/ShareWithPersonModal", () => ({ default: () => null }));
vi.mock("../../../src/components/files/FileActivityModal", () => ({ default: () => null }));

import FolderContentRow from "../../../src/components/files/FolderContentRow";
import KeyboardTarget from "../../../src/components/files/KeyboardTarget";

const node = {
  id: "1",
  name: "Fotos",
  type: FileSystemNodeType.FOLDER,
  metadata: { lastModified: "2026-01-01", sharedWithUserCount: 0 },
} as unknown as FileSystemNode;

describe("FolderContentRow keyboard access", () => {
  it("opens the folder and toggles favorite from the keyboard", async () => {
    const user = userEvent.setup();
    render(<FolderContentRow node={node} selected={false} selectionActive={false} onToggleSelect={vi.fn()} />);

    screen.getByRole("button", { name: "Fotos" }).focus();
    await user.keyboard("{Enter}");
    expect(handleActivate).toHaveBeenCalledTimes(1);

    screen.getByRole("button", { name: /favoritos/i }).focus();
    await user.keyboard("{Enter}");
    expect(handleToggleFavorite).toHaveBeenCalledTimes(1);
    expect(handleActivate).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("checkbox", { name: "Seleccionar Fotos" })).toBeInTheDocument();
  });
});

describe("KeyboardTarget", () => {
  it("is an inline element so ellipsis and dragging keep working, and answers Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <div onClick={onClick}>
        <KeyboardTarget>Fotos</KeyboardTarget>
      </div>,
    );

    const target = screen.getByRole("button", { name: "Fotos" });
    expect(target.tagName).toBe("SPAN");
    target.focus();
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
