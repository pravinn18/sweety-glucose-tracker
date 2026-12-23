import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  render,
  screen,
  within,
  waitFor,
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ReadingForm from "../components/readings/ReadingForm";

import { AuthContext } from "../context/auth.context";

import api from "../api/axios";

// Mock Axios instead of the reading service
vi.mock("../api/axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const TEST_DATE = "2024-03-15";

const existingReading = {
  id: "reading-lunch",
  date: TEST_DATE,
  slot: "AFTER_LUNCH",
  slotLabel: "After lunch",
  value: 145,
};

const fullDayReadings = [
  {
    id: "reading-morning",
    date: TEST_DATE,
    slot: "MORNING_FASTING",
    value: 95,
  },
  {
    id: "reading-breakfast",
    date: TEST_DATE,
    slot: "AFTER_BREAKFAST",
    value: 130,
  },
  existingReading,
  {
    id: "reading-dinner",
    date: TEST_DATE,
    slot: "AFTER_DINNER",
    value: 120,
  },
];

// Simulate a real Axios GET response
function mockAvailability(readings = []) {
  api.get.mockResolvedValue({
    data: {
      success: true,
      data: readings,
      pagination: {
        page: 1,
        limit: 4,
        total: readings.length,
        totalPages: readings.length ? 1 : 0,
      },
    },
  });
}

// Render the real ReadingForm with authentication context
async function renderReadingForm({
  reading = null,
  availabilityFailed = false,
} = {}) {
  const user = userEvent.setup();

  const onSaved = vi.fn();

  const onCancel = vi.fn();

  const refreshUser = vi.fn();

  const authContextValue = {
    user: {
      id: "test-user",
      name: "Demo Patient",
      email: "demo@sweety.example",
    },

    loading: false,

    isAuthenticated: true,

    sessionError: "",

    refreshUser,
  };

  const { container } = render(
    <AuthContext.Provider value={authContextValue}>
      <ReadingForm
        reading={reading}
        initialDate={TEST_DATE}
        version={0}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    </AuthContext.Provider>,
  );

  // Wait until the real useApiData hook finishes
  if (availabilityFailed) {
    await screen.findByText(/slot availability is unavailable/i);
  } else {
    await screen.findByText("Slot availability");
  }

  const dateInput = container.querySelector('input[name="date"]');

  expect(dateInput).not.toBeNull();

  const slotInput = screen.getByRole("combobox", {
    name: "Time slot",
  });

  const valueInput = screen.getByRole("spinbutton");

  const submitButton = screen.getByRole("button", {
    name: reading ? "Update reading" : "Save reading",
  });

  return {
    user,
    onSaved,
    onCancel,
    refreshUser,
    dateInput,
    slotInput,
    valueInput,
    submitButton,
  };
}

// Reset mocked API responses before each test
beforeEach(() => {
  vi.resetAllMocks();

  mockAvailability();

  api.post.mockImplementation(async (_url, payload) => ({
    data: {
      success: true,

      message: "Reading added successfully.",

      data: {
        id: "new-reading",
        ...payload,
      },
    },
  }));

  api.patch.mockImplementation(async (_url, payload) => ({
    data: {
      success: true,

      message: "Reading updated successfully.",

      data: {
        id: existingReading.id,
        ...payload,
      },
    },
  }));
});

describe("ReadingForm", () => {
  // TEST 1: Rendering

  it("renders the date, glucose input and four time slots", async () => {
    const { dateInput, slotInput, valueInput, submitButton } =
      await renderReadingForm();

    expect(dateInput).toHaveValue(TEST_DATE);

    expect(slotInput).toHaveValue("MORNING_FASTING");

    expect(valueInput).toHaveValue(null);

    expect(submitButton).toBeInTheDocument();

    expect(within(slotInput).getAllByRole("option")).toHaveLength(4);

    expect(api.get).toHaveBeenCalledWith(
      `/readings?date=${TEST_DATE}&limit=4`,

      expect.objectContaining({
        signal: expect.anything(),
      }),
    );
  });

  // TESTS 2–5: Glucose value validation

  it.each([
    ["", "Please enter a glucose value."],
    ["39", "Value must be between 40 and 600 mg/dl."],
    ["601", "Value must be between 40 and 600 mg/dl."],
    ["120.5", "Glucose value must be a whole number."],
  ])(
    "rejects invalid glucose value '%s'",

    async (value, expectedMessage) => {
      const { user, valueInput, submitButton } = await renderReadingForm();

      fireEvent.change(valueInput, {
        target: {
          value,
        },
      });

      await user.click(submitButton);

      expect(await screen.findByText(expectedMessage)).toBeInTheDocument();

      expect(api.post).not.toHaveBeenCalled();
    },
  );

  // TEST 6: Required date

  it("rejects an empty reading date", async () => {
    const { user, dateInput, valueInput, submitButton } =
      await renderReadingForm();

    fireEvent.change(dateInput, {
      target: {
        value: "",
      },
    });

    fireEvent.change(valueInput, {
      target: {
        value: "120",
      },
    });

    await user.click(submitButton);

    expect(
      await screen.findByText("Please select a date."),
    ).toBeInTheDocument();

    expect(api.post).not.toHaveBeenCalled();
  });

  // TEST 7: Future date validation

  it("rejects future reading dates", async () => {
    const { user, dateInput, valueInput, submitButton } =
      await renderReadingForm();

    fireEvent.change(dateInput, {
      target: {
        value: "2099-01-01",
      },
    });

    fireEvent.change(valueInput, {
      target: {
        value: "120",
      },
    });

    await user.click(submitButton);

    expect(
      await screen.findByText("Date cannot be in the future."),
    ).toBeInTheDocument();

    expect(api.post).not.toHaveBeenCalled();
  });

  // TESTS 8–10: Valid readings and boundaries

  it.each([40, 120, 600])(
    "successfully submits glucose value %s",

    async (value) => {
      const { user, valueInput, submitButton, onSaved } =
        await renderReadingForm();

      fireEvent.change(valueInput, {
        target: {
          value: String(value),
        },
      });

      await user.click(submitButton);

      expect(api.post).toHaveBeenCalledTimes(1);

      expect(api.post).toHaveBeenCalledWith("/readings", {
        date: TEST_DATE,
        slot: "MORNING_FASTING",
        value,
      });

      await waitFor(() => {
        expect(onSaved).toHaveBeenCalledWith(
          {
            id: "new-reading",
            date: TEST_DATE,
            slot: "MORNING_FASTING",
            value,
          },

          "Reading added successfully.",
        );
      });
    },
  );

  // TEST 11: Local duplicate-slot validation

  it("rejects a slot that already has a reading", async () => {
    mockAvailability([existingReading]);

    const { user, slotInput, valueInput, submitButton, onSaved } =
      await renderReadingForm();

    expect(
      within(slotInput).getByRole("option", {
        name: /after lunch.*recorded/i,
      }),
    ).toBeInTheDocument();

    await user.selectOptions(slotInput, "AFTER_LUNCH");

    fireEvent.change(valueInput, {
      target: {
        value: "145",
      },
    });

    await user.click(submitButton);

    expect(
      await screen.findByText(
        "You already have an After lunch reading for this date.",
      ),
    ).toBeInTheDocument();

    expect(api.post).not.toHaveBeenCalled();

    expect(onSaved).not.toHaveBeenCalled();
  });

  // TEST 12: Maximum four readings

  it("prevents adding a fifth daily reading", async () => {
    mockAvailability(fullDayReadings);

    const { user, valueInput, submitButton } = await renderReadingForm();

    fireEvent.change(valueInput, {
      target: {
        value: "110",
      },
    });

    await user.click(submitButton);

    expect(
      await screen.findByText("You can add only 4 readings per day."),
    ).toBeInTheDocument();

    expect(api.post).not.toHaveBeenCalled();
  });

  // TESTS 13–14: Backend validation errors

  it.each([
    "You already have an After lunch reading for this date.",
    "You can add only 4 readings per day.",
  ])(
    "displays the backend error '%s'",

    async (message) => {
      api.post.mockRejectedValue({
        response: {
          status: 409,

          data: {
            success: false,
            message,
          },
        },
      });

      const { user, slotInput, valueInput, submitButton, onSaved } =
        await renderReadingForm();

      await user.selectOptions(slotInput, "AFTER_LUNCH");

      fireEvent.change(valueInput, {
        target: {
          value: "145",
        },
      });

      await user.click(submitButton);

      expect(await screen.findByText(message)).toBeInTheDocument();

      expect(api.post).toHaveBeenCalledTimes(1);

      expect(onSaved).not.toHaveBeenCalled();
    },
  );

  // TEST 15: Edit a reading on a full day

  it("allows editing an existing reading even when all four slots are occupied", async () => {
    mockAvailability(fullDayReadings);

    const { user, dateInput, slotInput, valueInput, submitButton, onSaved } =
      await renderReadingForm({
        reading: existingReading,
      });

    expect(dateInput).toHaveValue(TEST_DATE);

    expect(slotInput).toHaveValue("AFTER_LUNCH");

    expect(valueInput).toHaveValue(145);

    fireEvent.change(valueInput, {
      target: {
        value: "155",
      },
    });

    await user.click(submitButton);

    expect(api.patch).toHaveBeenCalledWith(`/readings/${existingReading.id}`, {
      date: TEST_DATE,
      slot: "AFTER_LUNCH",
      value: 155,
    });

    expect(api.post).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(
        {
          id: existingReading.id,
          date: TEST_DATE,
          slot: "AFTER_LUNCH",
          value: 155,
        },

        "Reading updated successfully.",
      );
    });
  });

  // TEST 16: Cancel editing

  it("cancels editing without saving changes", async () => {
    const { user, onCancel } = await renderReadingForm({
      reading: existingReading,
    });

    await user.click(
      screen.getByRole("button", {
        name: "Cancel edit",
      }),
    );

    expect(onCancel).toHaveBeenCalledTimes(1);

    expect(api.post).not.toHaveBeenCalled();

    expect(api.patch).not.toHaveBeenCalled();
  });

  // TEST 17: Expired authentication

  it("refreshes the session when the backend returns 401", async () => {
    api.post.mockRejectedValue({
      response: {
        status: 401,
        data: {
          success: false,
          message: "Unauthorized",
        },
      },
    });

    const { user, valueInput, submitButton, refreshUser, onSaved } =
      await renderReadingForm();

    fireEvent.change(valueInput, {
      target: {
        value: "120",
      },
    });

    await user.click(submitButton);

    await waitFor(() => {
      expect(refreshUser).toHaveBeenCalledTimes(1);
    });

    expect(onSaved).not.toHaveBeenCalled();
  });

  // TEST 18: Slot availability unavailable

  it("allows the server to validate readings when slot availability cannot be retrieved", async () => {
    api.get.mockRejectedValue({
      response: {
        status: 503,
        data: {
          message: "Service unavailable",
        },
      },
    });

    const { user, valueInput, submitButton, onSaved } = await renderReadingForm(
      {
        availabilityFailed: true,
      },
    );

    expect(
      screen.getByText(/slot availability is unavailable/i),
    ).toBeInTheDocument();

    fireEvent.change(valueInput, {
      target: {
        value: "120",
      },
    });

    await user.click(submitButton);

    expect(api.post).toHaveBeenCalledWith("/readings", {
      date: TEST_DATE,
      slot: "MORNING_FASTING",
      value: 120,
    });

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledTimes(1);
    });
  });
});
