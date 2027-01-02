import { describe, it, expect } from "vitest";
import i18n from "../../src/i18n/config";

describe("document language", () => {
  it("follows the app language", async () => {
    await i18n.changeLanguage("en");
    expect(document.documentElement.lang).toBe("en");
    await i18n.changeLanguage("es");
    expect(document.documentElement.lang).toBe("es");
  });
});
