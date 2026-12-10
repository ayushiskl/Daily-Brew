import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import * as ticketsApi from "../../api/ticketsApi";
import * as aiApi from "../../api/aiApi";
import { AdminTicketsPage } from "./AdminTicketsPage";
import { AdminAssistantPage } from "./AdminAssistantPage";

describe("AdminTicketsPage — editable suggested reply, flags, and simulated log notice", () => {
  it("renders open ticket with warnings, editable suggested reply, and explicit internal simulation disclaimer", async () => {
    vi.spyOn(ticketsApi, "fetchTickets").mockResolvedValue({
      data: [
        {
          ticketId: "T501",
          customerPhone: "9876500011",
          createdAt: "2026-11-26T11:00:00Z",
          channel: "whatsapp",
          message: "where is my order??",
          status: "open",
          replies: [],
          customer: { id: "c1", name: "Asha R", phone: "9876500011" },
          latestOrder: {
            orderId: "DB10233",
            status: "packed",
            createdAt: "2026-11-25T09:05:00Z",
            courier: null,
            awb: null,
            items: "Instant Coffee x3",
            total: 747,
            isDelayed: false,
            daysSinceOrder: 15,
          },
          suggestedReply: "Hi Asha R, your Daily Brew order DB10233 is packed.",
          flags: {
            hasMultipleOpenTickets: true,
            openTicketCount: 2,
            hasDelayedOrder: true,
            latestOrderDelayed: false,
            missingOrder: false,
          },
        },
      ],
      meta: { total: 1, flaggedRepeatCustomers: 1, flaggedDelayedOrders: 1 },
    });

    render(
      <MemoryRouter>
        <AdminTicketsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Multiple Open Tickets Warning:")).toBeInTheDocument();
    });
    expect(screen.getByText("Delayed Shipment Warning:")).toBeInTheDocument();
    expect(screen.getByText(/Internal Simulation Notice:/i)).toBeInTheDocument();

    const textarea = screen.getByLabelText("Editable suggested reply");
    expect(textarea).toHaveValue(
      "Hi Asha R, your Daily Brew order DB10233 is packed."
    );

    fireEvent.change(textarea, {
      target: { value: "Edited reply for Asha R." },
    });
    expect(textarea).toHaveValue("Edited reply for Asha R.");
  });
});

describe("AdminAssistantPage — Brew Buddy proxy and No-LLM-Call indicator", () => {
  it("displays clear indicator when an answer is generated without an LLM call", async () => {
    vi.spyOn(aiApi, "fetchKnowledgeBase").mockResolvedValue({
      entries: [
        {
          id: "kb-004",
          topic: "orders",
          text: "Orders ship in 1–2 business days.",
        },
      ],
    });
    vi.spyOn(aiApi, "sendBrewBuddyMessage").mockResolvedValue({
      answer: "Please share your Order ID and I will hand this over to support.",
      retrieved_kb_ids: ["kb-004"],
      model: "none (deterministic rule)",
      input_tokens: 0,
      output_tokens: 0,
      latency_s: 0.001,
      escalated: true,
      llm_called: false,
      rule_triggered: "order_status_handover",
      provider_status: "skipped_llm",
      error: null,
    });

    render(
      <MemoryRouter>
        <AdminAssistantPage />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Customer query");
    fireEvent.change(input, { target: { value: "Where is my order DB10231?" } });
    fireEvent.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByTestId("no-llm-badge")).toBeInTheDocument();
    });
    expect(screen.getByText(/Escalated to Support/i)).toBeInTheDocument();
  });
});
