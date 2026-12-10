import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

import Screen from "./Login";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function fillForm(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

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

describe("Log in screen", () => {
  it("[AC-004] signs the student in, stores the session token, and shows the success state", async () => {
    const token = crypto.randomUUID();
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { token },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fillForm("lina.hartmann@stud.uni-mainz.de", "goodpass1");
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() =>
      expect(screen.getByText("Logged in, opening your workspace")).toBeInTheDocument(),
    );

    expect(api.POST).toHaveBeenCalledWith("/auth/login", {
      body: { email: "lina.hartmann@stud.uni-mainz.de", password: "goodpass1" },
    });
    expect(getSessionToken()).toBe(token);
  });

  it("[AC-005] shows the generic invalid-credentials message and does not sign the student in", async () => {
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "Wrong email or password." },
      response: { status: 401 },
    });

    renderScreen();
    fillForm("lina.hartmann@stud.uni-mainz.de", "wrongpass1");
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() =>
      expect(screen.getByText("Email or password is not correct")).toBeInTheDocument(),
    );
    expect(
      screen.getByText(
        "We do not say which of the two, that keeps accounts safe. Check both and try again.",
      ),
    ).toBeInTheDocument();
    expect(getSessionToken()).toBeNull();
  });
});
