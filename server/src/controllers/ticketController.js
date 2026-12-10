import {
  getEnrichedTicketById,
  listEnrichedTickets,
  sendTicketReply,
} from "../services/ticketService.js";

export async function listTicketsController(req, res, next) {
  try {
    const { status, flaggedOnly, page, limit, asOf } = req.query;
    const evaluationNow = asOf ? new Date(asOf) : new Date();

    const result = await listEnrichedTickets({
      status,
      flaggedOnly,
      page,
      limit,
      now: evaluationNow,
    });

    return res.status(200).json({
      success: true,
      data: result.items,
      meta: {
        ...result.meta,
        evaluatedAt: evaluationNow.toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getTicketByIdController(req, res, next) {
  try {
    const { ticketId } = req.params;
    const { asOf } = req.query;
    const evaluationNow = asOf ? new Date(asOf) : new Date();

    const ticket = await getEnrichedTicketById(ticketId, evaluationNow);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: {
          code: "TICKET_NOT_FOUND",
          message: `No support ticket found with ID "${ticketId}".`,
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: ticket,
      meta: { evaluatedAt: evaluationNow.toISOString() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function replyToTicketController(req, res, next) {
  try {
    const { ticketId } = req.params;
    const { replyText, sentBy, resolve } = req.body;

    const updated = await sendTicketReply(ticketId, {
      replyText,
      sentBy,
      resolve,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: {
          code: "TICKET_NOT_FOUND",
          message: `No support ticket found with ID "${ticketId}".`,
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}
