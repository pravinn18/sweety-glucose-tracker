import { useContext, useState } from "react";

import { describe, it, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor, act } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import AuthProvider from "../context/AuthProvider";

import { AuthContext } from "../context/auth.context";

import { authService } from "../services/auth.service";

// Mock the authentication API
vi.mock("../services/auth.service", () => ({
  authService: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

const demoUser = {
  id: "test-user-123",
  name: "Demo Patient",
  email: "demo@sweety.example",
};

const credentials = {
  email: demoUser.email,
  password: "TestPassword@123",
};

// Component used to observe the real AuthProvider
function AuthTestConsumer() {
  const {
    user,
    loading,
    sessionError,
    isAuthenticated,
    login,
    logout,
    register,
    refreshUser,
  } = useContext(AuthContext);

  const [actionMessage, setActionMessage] = useState("");

  async function handleLogin() {
    try {
      await login(credentials);
    } catch (error) {
      setActionMessage(error.message);
    }
  }

  async function handleRegister() {
    await register({
      name: demoUser.name,
      ...credentials,
    });

    setActionMessage("Registration successful");
  }

  if (loading) {
    return <p>Checking session</p>;
  }

  return (
    <div>
      <p>{isAuthenticated ? "Authenticated" : "Not authenticated"}</p>

      {user && <p>{user.name}</p>}

      {sessionError && <p role="alert">{sessionError}</p>}

      {actionMessage && <p>{actionMessage}</p>}

      <button type="button" onClick={handleLogin}>
        Login
      </button>

      <button type="button" onClick={handleRegister}>
        Register
      </button>

      <button type="button" onClick={logout}>
        Logout
      </button>

      <button type="button" onClick={() => refreshUser()}>
        Refresh session
      </button>
    </div>
  );
}

// Reusable render function
function renderAuthProvider() {
  return render(
    <AuthProvider>
      <AuthTestConsumer />
    </AuthProvider>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();

  authService.login.mockResolvedValue({});

  authService.logout.mockResolvedValue({});

  authService.register.mockResolvedValue({
    success: true,
    data: demoUser,
  });
});

describe("AuthProvider", () => {
  it("shows loading and restores an existing session", async () => {
    let completeRequest;

    const pendingRequest = new Promise((resolve) => {
      completeRequest = resolve;
    });

    authService.getMe.mockReturnValueOnce(pendingRequest);

    renderAuthProvider();

    expect(screen.getByText("Checking session")).toBeInTheDocument();

    await act(async () => {
      completeRequest({
        success: true,
        data: demoUser,
      });
    });

    expect(await screen.findByText("Demo Patient")).toBeInTheDocument();

    expect(screen.getByText("Authenticated")).toBeInTheDocument();
  });

  it("handles an unauthenticated session", async () => {
    authService.getMe.mockRejectedValue({
      response: {
        status: 401,
      },
    });

    renderAuthProvider();

    expect(await screen.findByText("Not authenticated")).toBeInTheDocument();

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("displays unexpected session errors", async () => {
    authService.getMe.mockRejectedValue({
      response: {
        status: 503,
        data: {
          message: "Unable to verify your session.",
        },
      },
    });

    renderAuthProvider();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to verify your session.",
    );
  });

  it("logs in and retrieves the current user", async () => {
    const user = userEvent.setup();

    authService.getMe
      .mockRejectedValueOnce({
        response: {
          status: 401,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: demoUser,
      });

    renderAuthProvider();

    await screen.findByText("Not authenticated");

    await user.click(
      screen.getByRole("button", {
        name: "Login",
      }),
    );

    expect(await screen.findByText("Demo Patient")).toBeInTheDocument();

    expect(authService.login).toHaveBeenCalledWith(credentials);

    expect(authService.getMe).toHaveBeenCalledTimes(2);
  });

  it("does not authenticate a user when login fails", async () => {
    const user = userEvent.setup();

    authService.getMe.mockRejectedValue({
      response: {
        status: 401,
      },
    });

    authService.login.mockRejectedValue(
      new Error("Invalid email or password."),
    );

    renderAuthProvider();

    await screen.findByText("Not authenticated");

    await user.click(
      screen.getByRole("button", {
        name: "Login",
      }),
    );

    expect(
      await screen.findByText("Invalid email or password."),
    ).toBeInTheDocument();

    expect(screen.getByText("Not authenticated")).toBeInTheDocument();
  });

  it("registers a new user", async () => {
    const user = userEvent.setup();

    authService.getMe.mockRejectedValue({
      response: {
        status: 401,
      },
    });

    renderAuthProvider();

    await screen.findByText("Not authenticated");

    await user.click(
      screen.getByRole("button", {
        name: "Register",
      }),
    );

    expect(
      await screen.findByText("Registration successful"),
    ).toBeInTheDocument();

    expect(authService.register).toHaveBeenCalledWith({
      name: demoUser.name,
      ...credentials,
    });
  });

  it("clears authentication state after logout", async () => {
    const user = userEvent.setup();

    authService.getMe.mockResolvedValue({
      success: true,
      data: demoUser,
    });

    renderAuthProvider();

    await screen.findByText("Demo Patient");

    await user.click(
      screen.getByRole("button", {
        name: "Logout",
      }),
    );

    expect(await screen.findByText("Not authenticated")).toBeInTheDocument();

    expect(screen.queryByText("Demo Patient")).not.toBeInTheDocument();

    expect(authService.logout).toHaveBeenCalledTimes(1);
  });

  it("refreshes the authenticated session", async () => {
    const user = userEvent.setup();

    authService.getMe
      .mockResolvedValueOnce({
        success: true,
        data: demoUser,
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          ...demoUser,
          name: "Updated Patient",
        },
      });

    renderAuthProvider();

    await screen.findByText("Demo Patient");

    await user.click(
      screen.getByRole("button", {
        name: "Refresh session",
      }),
    );

    await waitFor(() => {
      expect(screen.getByText("Updated Patient")).toBeInTheDocument();
    });
  });
});
