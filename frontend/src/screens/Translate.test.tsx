import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./Translate";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

const navigateSpy = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateSpy,
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

afterEach(() => {
  clearSessionToken();
  vi.clearAllMocks();
});

describe("Translate transcript screen", () => {
  it("[AC-006] signing out calls the logout endpoint, ends the local session, and returns to login", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const dialog = screen.getByRole("group", { name: "Confirm sign out" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(api.POST).toHaveBeenCalledWith("/auth/logout"));
    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-006] ends the local session and returns to login even when the logout request fails", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("network down"));

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const dialog = screen.getByRole("group", { name: "Confirm sign out" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-007] prompts an already signed-out student to log in again instead of opening the workspace", () => {
    clearSessionToken();

    renderScreen();

    expect(screen.getByText("Your session has expired")).toBeInTheDocument();
    expect(
      screen.getByText(
        "You were signed out after a period without activity, so your saved translations are locked. Log in again to open them and to start a new translation.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Your transcript" })).toBeNull();
  });

  it("[AC-007] the expired-session screen sends the student back to log in", () => {
    clearSessionToken();

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Log in again" }));

    expect(navigateSpy).toHaveBeenCalledWith("login");
  });
});
