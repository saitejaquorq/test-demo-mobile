import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

import Screen from "./Signup";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function fillForm(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: email } });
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

describe("Create account screen", () => {
  it("[AC-001] creates the account, stores the session token, and shows the signed-in state", async () => {
    const token = crypto.randomUUID();
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { token },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fillForm("ana.rezende@usp.br", "goodpass1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(screen.getByText("Account created, you are signed in")).toBeInTheDocument(),
    );

    expect(api.POST).toHaveBeenCalledWith("/auth/signup", {
      body: { email: "ana.rezende@usp.br", password: "goodpass1" },
    });
    expect(getSessionToken()).toBe(token);
  });

  it("[AC-002] tells the student the email is already registered and does not sign them in", async () => {
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "conflict" },
      response: { status: 409 },
    });

    renderScreen();
    fillForm("taken@uni.edu", "goodpass1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(
        screen.getByText("taken@uni.edu already has an account, so we did not create another one."),
      ).toBeInTheDocument(),
    );
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-003] shows a message explaining what to correct for an invalid email or password", async () => {
    renderScreen();
    fillForm("not-an-email", "short");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText(
        "That is not a complete email address. Check the @ and the part after it.",
      ),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-018] signs the student up with no payment, card or subscription step blocking them", async () => {
    const token = crypto.randomUUID();
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { token },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByText(/enter your card/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /pay|subscribe|upgrade|checkout/i })).toBeNull();

    fillForm("ana.rezende@usp.br", "goodpass1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(screen.getByText("Account created, you are signed in")).toBeInTheDocument(),
    );

    expect(api.POST).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /pay|subscribe|upgrade|checkout/i })).toBeNull();
  });

  it("[AC-003] shows the server's invalid-input message when the API rejects the submission", async () => {
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "invalid" },
      response: { status: 422 },
    });

    renderScreen();
    fillForm("ana.rezende@usp.br", "goodpass1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(
        screen.getByText(
          "That email or password is not valid. Check the email address and the password requirements, then try again.",
        ),
      ).toBeInTheDocument(),
    );
    expect(getSessionToken()).toBeNull();
  });
});
