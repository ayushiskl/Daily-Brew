import {
  listDelayedShipments,
  listOrders,
  searchCustomerOrders,
} from "../services/orderService.js";

export async function searchOrdersController(req, res, next) {
  try {
    const { q, phone, orderId, awb, asOf } = req.query;
    const evaluationNow = asOf ? new Date(asOf) : new Date();

    const result = await searchCustomerOrders({
      q,
      phone,
      orderId,
      awb,
      now: evaluationNow,
    });

    return res.status(200).json({
      success: true,
      data: result,
      meta: {
        evaluatedAt: evaluationNow.toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listOrdersController(req, res, next) {
  try {
    const { status, delayedOnly, page, limit, asOf } = req.query;
    const evaluationNow = asOf ? new Date(asOf) : new Date();

    const result = await listOrders({
      status,
      delayedOnly,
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

export async function listDelayedOrdersController(req, res, next) {
  try {
    const { page, limit, asOf } = req.query;
    const evaluationNow = asOf ? new Date(asOf) : new Date();

    const result = await listDelayedShipments({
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
