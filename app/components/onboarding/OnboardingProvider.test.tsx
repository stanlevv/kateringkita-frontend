// Test OnboardingProvider: dialog sambutan (Lewati, Mulai tur di layar lebar, Mengerti di ponsel) dan tur singkat
// halaman yang berjalan sendiri sekali setelah sambutan pernah ditutup.
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

let path = "/dashboard";
const runTour = vi.fn<(steps: unknown, onFinish: () => void) => boolean>(() => true);
vi.mock("next/navigation", () => ({ usePathname: () => path }));
vi.mock("./run-tour", () => ({ runTour: (steps: unknown, onFinish: () => void) => runTour(steps, onFinish) }));
import { OnboardingProvider, useOnboarding } from "./OnboardingProvider";
import { onboardingKey, parseOnboarding } from "@/lib/onboarding";

/** Meniru lebar layar untuk matchMedia("(min-width: 768px)"). */
function setScreenWidth(width: number) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("min-width: 768px") ? width >= 768 : false,
    addEventListener() {},
    removeEventListener() {},
  }));
}

/** Tombol uji yang memanggil start(), seperti tombol Panduan di menu akun. */
function StartButton() {
  const onboarding = useOnboarding();
  return (
    <button type="button" onClick={() => onboarding?.start()}>
      Panduan
    </button>
  );
}

const renderProvider = () =>
  render(
    <OnboardingProvider userId="7">
      <StartButton />
      <section data-tour="report-range">Rentang</section>
    </OnboardingProvider>,
  );

const savedState = () => parseOnboarding(localStorage.getItem(onboardingKey("7")) ?? "");

beforeEach(() => {
  localStorage.clear();
  runTour.mockClear();
  path = "/dashboard";
  setScreenWidth(1280);
});

describe("dialog sambutan", () => {
  it("Panduan di dashboard membuka sambutan; Lewati menandai sudah dilihat", async () => {
    renderProvider();
    await userEvent.click(screen.getByRole("button", { name: "Panduan" }));
    expect(screen.getByRole("dialog", { name: "Selamat datang di KateringKita" })).toBeInTheDocument();
    expect(screen.getByText("Atur porsi tiap hari")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Lewati" }));
    expect(savedState().welcomeSeen).toBe(true);
  });

  it("layar lebar: slide terakhir menawarkan Mulai tur, lalu tur dashboard berjalan", async () => {
    renderProvider();
    await userEvent.click(screen.getByRole("button", { name: "Panduan" }));
    await userEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    await userEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    await userEvent.click(screen.getByRole("button", { name: "Mulai tur" }));
    await waitFor(() => expect(runTour).toHaveBeenCalledTimes(1));
    act(() => runTour.mock.calls[0][1]());
    expect(savedState()).toMatchObject({ welcomeSeen: true, toursSeen: ["dashboard"] });
  });

  it("ponsel: tanpa tur, slide terakhir hanya Mengerti", async () => {
    setScreenWidth(390);
    renderProvider();
    await userEvent.click(screen.getByRole("button", { name: "Panduan" }));
    await userEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    await userEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.queryByRole("button", { name: "Mulai tur" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Mengerti" }));
    expect(runTour).not.toHaveBeenCalled();
  });
});

describe("tur singkat halaman", () => {
  it("berjalan sendiri sekali setelah sambutan dilihat", async () => {
    path = "/laporan";
    localStorage.setItem(onboardingKey("7"), JSON.stringify({ v: 1, welcomeSeen: true }));
    renderProvider();
    await waitFor(() => expect(runTour).toHaveBeenCalledTimes(1));
    act(() => runTour.mock.calls[0][1]());
    expect(savedState().toursSeen).toEqual(["laporan"]);
  });

  it("tidak berjalan sebelum sambutan dilihat, atau bila sudah pernah", async () => {
    path = "/laporan";
    const { unmount } = renderProvider();
    localStorage.setItem(onboardingKey("7"), JSON.stringify({ v: 1, welcomeSeen: true, toursSeen: ["laporan"] }));
    unmount();
    renderProvider();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(runTour).not.toHaveBeenCalled();
  });
});
