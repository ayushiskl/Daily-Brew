import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import * as authApi from "../api/authApi";
import { AuthProvider } from "../context/AuthContext";
import { LoginPage } from "./LoginPage";

describe("LoginPage — Dual-Role Customer & Admin Login", () => {
  it("switches cleanly between Customer Login and Admin / Support Login tabs and fills demo credentials", async () => {
    const loginSpy = vi.spyOn(authApi, "loginAccount").mockResolvedValue({
      token: "mock-admin-jwt",
      user: {
        id: "u1",
        name: "Daily Brew Support Admin",
        email: "support@dailybrew.in",
        role: "admin",
        phone: "",
      },
    });

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    // Default Customer tab shows Sign Up button and Customer demo accounts
    expect(screen.getByText(/Customer Sign In/i)).toBeInTheDocument();
    expect(screen.getByText(/New Customer\? Sign Up/i)).toBeInTheDocument();
    expect(screen.getByText(/asha@dailybrew\.in/i)).toBeInTheDocument();

    // Switch to Admin / Support Login tab
    fireEvent.click(screen.getByRole("tab", { name: /Admin \/ Support Login/i }));
    expect(screen.getByText(/Admin Support Sign In/i)).toBeInTheDocument();
    expect(screen.queryByText(/New Customer\? Sign Up/i)).not.toBeInTheDocument();

    // Click Admin demo quick-fill card
    fireEvent.click(screen.getByText(/support@dailybrew\.in/i));
    expect(screen.getByLabelText(/Admin Support Email/i)).toHaveValue("support@dailybrew.in");

    // Submit form -> calls loginAccount with expectedRole: "admin"
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Admin Support Portal/i }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({
        email: "support@dailybrew.in",
        password: "AdminBrew@2026",
        expectedRole: "admin",
      });
    });
  });
});
