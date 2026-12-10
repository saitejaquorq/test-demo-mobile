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

  it("[AC-008] typed or pasted transcript text is accepted and retained in the input field", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const textarea = screen.getByLabelText("Your transcript") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "Pasted transcript text" } });

    expect(textarea.value).toBe("Pasted transcript text");
  });

  it("[AC-009] offers no upload or OCR option and makes clear that only typed or pasted text is accepted", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();

    expect(
      screen.getByText(
        "Type or paste the text. There is no file upload here: scanned PDFs and photos are not read.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/upload/i)).toBeNull();
    expect(screen.queryByText(/OCR/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /upload/i })).toBeNull();
  });

  it("[AC-010] starting a translation with an empty field does not start it and prompts for transcript text", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const textarea = screen.getByLabelText("Your transcript") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(
      screen.getByText("Enter or paste your transcript text before translating."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-011] offers a wide range of languages for both the source and the target selector", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const source = screen.getByLabelText("Transcript is written in") as HTMLSelectElement;
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;

    const sourceLabels = Array.from(source.options).map((o) => o.label);
    const targetLabels = Array.from(target.options).map((o) => o.label);

    expect(sourceLabels).toEqual(targetLabels);
    expect(sourceLabels).toEqual(
      expect.arrayContaining([
        "Arabic",
        "Chinese (Simplified)",
        "French",
        "German",
        "Hindi",
        "Japanese",
        "Russian",
        "Spanish",
      ]),
    );
    expect(sourceLabels.length).toBeGreaterThan(10);
  });

  it("[AC-012] does not start the translation and prompts to choose both languages when one is missing", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const source = screen.getByLabelText("Transcript is written in") as HTMLSelectElement;
    fireEvent.change(source, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(screen.getByText("Choose both a source and a target language.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-013] warns that source and target are the same before proceeding", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;
    fireEvent.change(target, { target: { value: "Spanish" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(
      screen.getByText(
        "Source and target are both Spanish. The text would come back in the same language.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-013] proceeds with the translation when the student confirms the same-language warning", async () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;
    fireEvent.change(target, { target: { value: "Spanish" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    fireEvent.click(screen.getByRole("button", { name: "Translate anyway" }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Translating Spanish into Spanish."),
    );
  });
});
