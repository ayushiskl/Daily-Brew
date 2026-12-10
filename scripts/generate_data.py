"""
scripts/generate_data.py

Deterministic synthetic dataset generator for Daily Brew Part C.
- Preserves the exact 4 starter rows in data/orders.csv (DB10231..DB10234)
- Preserves the exact 2 starter rows in data/tickets.csv (T501..T502)
- Generates 996 synthetic realistic Indian D2C orders (total = 1,000 rows)
  using order IDs DB20001..DB20996 so synthetic records are clearly distinguishable.
- Generates 58 synthetic realistic support tickets (total = 60 rows)
  using ticket IDs T601..T658, including multiple customers with >1 open ticket
  and a ticket for a customer with no order record.
- Generates realistic delayed shipments (status='shipped' created >7 days ago)
  as well as recent shipments (<7 days ago), packed (empty courier/AWB),
  delivered, and returned orders.
"""
from __future__ import annotations

import csv
import json
import random
from datetime import datetime, timedelta
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"

STARTER_ORDERS = [
    {
        "order_id": "DB10231",
        "customer_phone": "9876500011",
        "customer_name": "Asha R",
        "created_at": "2026-11-20T10:12:00",
        "status": "shipped",
        "courier": "Delhivery",
        "awb": "DL883201",
        "pincode": "560034",
        "items": "Cold Brew 6-pack x1",
        "total": 540,
    },
    {
        "order_id": "DB10232",
        "customer_phone": "9876500022",
        "customer_name": "Rohit K",
        "created_at": "2026-11-21T14:40:00",
        "status": "delivered",
        "courier": "BlueDart",
        "awb": "BD772110",
        "pincode": "400050",
        "items": "Beans 250g x2",
        "total": 798,
    },
    {
        "order_id": "DB10233",
        "customer_phone": "9876500011",
        "customer_name": "Asha R",
        "created_at": "2026-11-25T09:05:00",
        "status": "packed",
        "courier": "",
        "awb": "",
        "pincode": "560034",
        "items": "Instant Coffee x3",
        "total": 747,
    },
    {
        "order_id": "DB10234",
        "customer_phone": "9876500033",
        "customer_name": "Meera S",
        "created_at": "2026-11-18T18:22:00",
        "status": "returned",
        "courier": "Delhivery",
        "awb": "DL883355",
        "pincode": "110017",
        "items": "Cold Brew 6-pack x1",
        "total": 540,
    },
]

STARTER_TICKETS = [
    {
        "ticket_id": "T501",
        "customer_phone": "9876500011",
        "created_at": "2026-11-26T11:00:00",
        "channel": "whatsapp",
        "message": "where is my order??",
        "status": "open",
    },
    {
        "ticket_id": "T502",
        "customer_phone": "9876500033",
        "created_at": "2026-11-26T12:30:00",
        "channel": "email",
        "message": "I never got my coffee, refund please",
        "status": "open",
    },
]

FIRST_NAMES = [
    "Aarav", "Aditi", "Akash", "Ananya", "Arjun", "Bhavna", "Dev", "Diya",
    "Gaurav", "Isha", "Kabir", "Kavya", "Kiran", "Manish", "Neha", "Nikhil",
    "Pooja", "Pranav", "Priya", "Rahul", "Riya", "Rohan", "Sakshi", "Sameer",
    "Sanya", "Siddharth", "Sneha", "Tanvi", "Varun", "Vikram", "Yash", "Zoya",
]
LAST_INITIALS = list("ABCDGHKLMNPRSTV")

PINCODES = [
    "560034", "560001", "560038", "400050", "400001", "400053",
    "110017", "110001", "110048", "500034", "500081", "600028",
    "411004", "411014", "700019", "380015", "302001", "682016",
]

COURIERS = [
    ("Delhivery", "DL"),
    ("BlueDart", "BD"),
    ("Xpressbees", "XB"),
]

CATALOG_ITEMS = [
    ("Cold Brew 6-pack", 540),
    ("Hazelnut Cold Brew 6-pack", 570),
    ("Beans 250g", 399),
    ("Instant Coffee", 249),
]

TICKET_MESSAGES = {
    "packed": [
        "Hi, when will my order be dispatched? Still showing packed.",
        "Placed my coffee order recently, has it shipped yet?",
        "Need my cold brew before weekend, any dispatch update?",
    ],
    "shipped_delayed": [
        "It's been over a week and my cold brew hasn't arrived yet!!",
        "Where is my shipment? Tracking hasn't moved in days.",
        "Order is delayed way past delivery date, please check urgently.",
    ],
    "shipped_recent": [
        "Can you share my tracking link and expected delivery date?",
        "Where is my order right now? Need delivery update.",
    ],
    "delivered": [
        "Tracking says delivered, checking who received the parcel.",
        "Received my box today, one bottle cap felt slightly loose.",
    ],
    "returned": [
        "My order shows returned to origin, I never got a call from courier!",
        "Please process my refund or re-ship my returned cold brew pack.",
    ],
}


def generate_dataset(total_orders: int = 1000, total_tickets: int = 60, seed: int = 20261210) -> dict:
    rng = random.Random(seed)
    now = datetime.now().replace(microsecond=0)

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # Build a synthetic customer pool (~310 customers so many have multiple orders)
    customers = [
        {"phone": "9876500011", "name": "Asha R", "pincode": "560034", "is_starter": True},
        {"phone": "9876500022", "name": "Rohit K", "pincode": "400050", "is_starter": True},
        {"phone": "9876500033", "name": "Meera S", "pincode": "110017", "is_starter": True},
    ]
    used_phones = {c["phone"] for c in customers}

    for idx in range(310):
        phone = f"98766{idx:05d}"
        if phone in used_phones:
            continue
        used_phones.add(phone)
        customers.append(
            {
                "phone": phone,
                "name": f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_INITIALS)}",
                "pincode": rng.choice(PINCODES),
                "is_starter": False,
            }
        )

    orders = list(STARTER_ORDERS)
    synthetic_order_count = total_orders - len(STARTER_ORDERS)
    awb_counter = 900001

    # Give extra weight to the first 60 synthetic customers so they reliably have 4-8 orders each
    repeat_pool = customers[3:63]
    general_pool = customers[3:]

    delayed_shipped_orders: list[dict] = []
    orders_by_status: dict[str, list[dict]] = {
        "packed": [],
        "shipped": [],
        "delivered": [],
        "returned": [],
    }

    for i in range(synthetic_order_count):
        order_id = f"DB{20001 + i}"
        cust = rng.choice(repeat_pool) if rng.random() < 0.42 else rng.choice(general_pool)

        # Realistic status distribution:
        # 56% delivered, 18% shipped (mix of delayed >7d and recent 1-5d), 16% packed, 10% returned
        roll = rng.random()
        if roll < 0.56:
            status = "delivered"
            days_ago = rng.randint(3, 60)
        elif roll < 0.74:
            status = "shipped"
            # ~35% of shipped orders are delayed (>7 days ago: 8..22 days)
            if rng.random() < 0.35:
                days_ago = rng.randint(8, 22)
            else:
                days_ago = rng.randint(1, 5)
        elif roll < 0.90:
            status = "packed"
            days_ago = rng.randint(0, 3)
        else:
            status = "returned"
            days_ago = rng.randint(6, 45)

        created_dt = now - timedelta(
            days=days_ago,
            hours=rng.randint(0, 23),
            minutes=rng.randint(0, 59),
            seconds=rng.randint(0, 59),
        )

        if status == "packed":
            courier = ""
            awb = ""
        else:
            courier_name, prefix = rng.choice(COURIERS)
            courier = courier_name
            awb = f"{prefix}{awb_counter}"
            awb_counter += 1

        sku_name, unit_price = rng.choice(CATALOG_ITEMS)
        qty = rng.choices([1, 2, 3], weights=[0.65, 0.25, 0.10], k=1)[0]
        items_str = f"{sku_name} x{qty}"
        total = unit_price * qty

        row = {
            "order_id": order_id,
            "customer_phone": cust["phone"],
            "customer_name": cust["name"],
            "created_at": created_dt.isoformat(),
            "status": status,
            "courier": courier,
            "awb": awb,
            "pincode": cust["pincode"],
            "items": items_str,
            "total": total,
        }
        orders.append(row)
        orders_by_status[status].append(row)
        if status == "shipped" and days_ago > 7:
            delayed_shipped_orders.append(row)

    # --- Tickets generation (preserving T501 & T502 verbatim) ---
    tickets = list(STARTER_TICKETS)
    ticket_seq = 601

    def add_ticket(phone: str, days_ago: int, channel: str, message: str, status: str) -> None:
        nonlocal ticket_seq
        dt = now - timedelta(
            days=days_ago,
            hours=rng.randint(0, 12),
            minutes=rng.randint(0, 59),
        )
        tickets.append(
            {
                "ticket_id": f"T{ticket_seq}",
                "customer_phone": phone,
                "created_at": dt.isoformat(),
                "channel": channel,
                "message": message,
                "status": status,
            }
        )
        ticket_seq += 1

    # 1. Create a second open ticket for Asha R (9876500011) so a starter customer clearly demonstrates >1 open ticket
    add_ticket(
        phone="9876500011",
        days_ago=1,
        channel="email",
        message="Following up on my WhatsApp message, please share an update on my order.",
        status="open",
    )

    # 2. Pick 10 synthetic customers with delayed shipped orders and give 6 of them 2 open tickets
    seen_delayed_phones: list[str] = []
    for row in delayed_shipped_orders:
        if row["customer_phone"] not in seen_delayed_phones:
            seen_delayed_phones.append(row["customer_phone"])
        if len(seen_delayed_phones) >= 12:
            break

    for idx, phone in enumerate(seen_delayed_phones):
        add_ticket(
            phone=phone,
            days_ago=rng.randint(0, 3),
            channel=rng.choice(["whatsapp", "email"]),
            message=rng.choice(TICKET_MESSAGES["shipped_delayed"]),
            status="open",
        )
        if idx < 6:
            add_ticket(
                phone=phone,
                days_ago=rng.randint(0, 1),
                channel="whatsapp",
                message="Still waiting for an update on my delayed coffee shipment, please help!",
                status="open",
            )

    # 3. Add one open ticket for a customer phone with ZERO orders (tests missing-order edge case)
    add_ticket(
        phone="9876999999",
        days_ago=0,
        channel="whatsapp",
        message="Hi, I ordered cold brew using a different number, can you help locate it?",
        status="open",
    )

    # 4. Fill remaining tickets across packed, shipped, delivered, returned (mix of open & resolved)
    while len(tickets) < total_tickets:
        status_bucket = rng.choice(["packed", "shipped", "delivered", "returned"])
        sample_order = rng.choice(orders_by_status[status_bucket])
        msg_key = (
            "shipped_recent" if status_bucket == "shipped" else status_bucket
        )
        t_status = "open" if rng.random() < 0.65 else "resolved"
        add_ticket(
            phone=sample_order["customer_phone"],
            days_ago=rng.randint(0, 10),
            channel=rng.choice(["whatsapp", "email"]),
            message=rng.choice(TICKET_MESSAGES[msg_key]),
            status=t_status,
        )

    # Write orders.csv with exact assignment column header
    orders_path = DATA_DIR / "orders.csv"
    order_fields = [
        "order_id",
        "customer_phone",
        "customer_name",
        "created_at",
        "status",
        "courier",
        "awb",
        "pincode",
        "items",
        "total",
    ]
    with orders_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=order_fields)
        writer.writeheader()
        writer.writerows(orders)

    # Write tickets.csv with exact assignment column header
    tickets_path = DATA_DIR / "tickets.csv"
    ticket_fields = [
        "ticket_id",
        "customer_phone",
        "created_at",
        "channel",
        "message",
        "status",
    ]
    with tickets_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=ticket_fields)
        writer.writeheader()
        writer.writerows(tickets)

    manifest = {
        "generated_at": now.isoformat(),
        "seed": seed,
        "orders": {
            "total": len(orders),
            "starter_ids": [o["order_id"] for o in STARTER_ORDERS],
            "synthetic_id_range": f"DB20001..DB{20000 + synthetic_order_count}",
            "synthetic_count": synthetic_order_count,
            "delayed_shipped_synthetic_count": len(delayed_shipped_orders),
        },
        "tickets": {
            "total": len(tickets),
            "starter_ids": [t["ticket_id"] for t in STARTER_TICKETS],
            "synthetic_id_range": f"T601..T{ticket_seq - 1}",
            "synthetic_count": len(tickets) - len(STARTER_TICKETS),
        },
    }
    (DATA_DIR / "dataset_manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    return manifest


if __name__ == "__main__":
    summary = generate_dataset()
    print(json.dumps(summary, indent=2))
