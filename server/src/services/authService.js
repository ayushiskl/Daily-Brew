import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { Order } from "../models/Order.js";
import { isOrderDelayed, getOrderAgeDays, normalizePhone } from "../utils/supportRules.js";

const SALT_ROUNDS = 10;

export function sanitizeUser(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    phone: doc.phone || "",
    createdAt: doc.createdAt,
  };
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id || user.id),
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone || "",
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

function createAuthError(statusCode, code, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

export async function registerCustomer({ name, email, password, phone = "" }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw createAuthError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "An account with this email already exists. Please sign in instead."
    );
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const normalizedPhone = phone ? normalizePhone(phone) : "";

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "customer",
    phone: normalizedPhone,
  });

  const safeUser = sanitizeUser(user);
  const token = signAuthToken(user);
  return { token, user: safeUser };
}

export async function loginUser({ email, password, expectedRole }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

  if (!user) {
    throw createAuthError(
      401,
      "INVALID_CREDENTIALS",
      "Invalid email or password. Please check your credentials and try again."
    );
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw createAuthError(
      401,
      "INVALID_CREDENTIALS",
      "Invalid email or password. Please check your credentials and try again."
    );
  }

  if (expectedRole && user.role !== expectedRole) {
    const portalLabel = expectedRole === "admin" ? "Admin / Support" : "Customer";
    const accountLabel = user.role === "admin" ? "Admin / Support" : "Customer";
    throw createAuthError(
      403,
      "ROLE_MISMATCH",
      `This account is registered as a ${accountLabel} account and cannot sign in via the ${portalLabel} tab. Please switch to the ${accountLabel} login tab.`
    );
  }

  const safeUser = sanitizeUser(user);
  const token = signAuthToken(user);
  return { token, user: safeUser };
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId).lean();
  if (!user) {
    throw createAuthError(404, "USER_NOT_FOUND", "User account not found.");
  }
  return sanitizeUser(user);
}

export async function getOrdersForCustomerUser(user, now = new Date()) {
  const normalizedPhone = normalizePhone(user.phone || "");
  if (!normalizedPhone || normalizedPhone.length < 10) {
    return {
      orders: [],
      summary: { totalOrders: 0, delayedOrdersCount: 0 },
    };
  }

  const docs = await Order.find({ customerPhone: normalizedPhone })
    .sort({ createdAt: -1 })
    .lean();

  const orders = docs.map((order) => {
    const delayed = isOrderDelayed(order, now);
    return {
      orderId: order.orderId,
      createdAt: order.createdAt,
      status: order.status,
      courier: order.courier || "",
      awb: order.awb || "",
      pincode: order.pincode || "",
      items: order.items,
      total: order.total,
      ageDays: getOrderAgeDays(order, now),
      flags: {
        delayedShipment: delayed,
        missingTracking:
          order.status === "shipped" && (!order.awb || !order.courier),
      },
    };
  });

  return {
    orders,
    summary: {
      totalOrders: orders.length,
      delayedOrdersCount: orders.filter((o) => o.flags.delayedShipment).length,
    },
  };
}

export async function seedDefaultUsers() {
  const defaults = [
    {
      name: "Daily Brew Support Admin",
      email: env.ADMIN_SEED_EMAIL.toLowerCase(),
      password: env.ADMIN_SEED_PASSWORD,
      role: "admin",
      phone: "",
    },
    {
      name: "Asha R",
      email: "asha@dailybrew.in",
      password: "Coffee@2026",
      role: "customer",
      phone: "9876500011",
    },
    {
      name: "Rohit K",
      email: "rohit@dailybrew.in",
      password: "Coffee@2026",
      role: "customer",
      phone: "9876500022",
    },
  ];

  let upserted = 0;
  for (const acct of defaults) {
    const existing = await User.findOne({ email: acct.email }).lean();
    if (!existing) {
      const passwordHash = await bcrypt.hash(acct.password, SALT_ROUNDS);
      await User.create({
        name: acct.name,
        email: acct.email,
        passwordHash,
        role: acct.role,
        phone: acct.phone,
      });
      upserted += 1;
    } else if (existing.role !== acct.role || existing.phone !== acct.phone) {
      await User.updateOne(
        { _id: existing._id },
        { $set: { role: acct.role, phone: acct.phone, name: acct.name } }
      );
    }
  }

  return { totalSeedAccounts: defaults.length, newlyCreated: upserted };
}
