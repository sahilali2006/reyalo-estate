import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const { MONGODB_URI, MONGODB_DB, ADMIN_SEED_NAME, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD } = process.env;

if (!MONGODB_URI || !ADMIN_SEED_EMAIL || !ADMIN_SEED_PASSWORD) {
  console.error("Set MONGODB_URI, ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in .env.local first.");
  process.exit(1);
}

if (ADMIN_SEED_PASSWORD.length < 12) {
  console.error("ADMIN_SEED_PASSWORD must contain at least 12 characters.");
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB || "reyalo_estate" });
  const users = mongoose.connection.collection("users");
  const email = ADMIN_SEED_EMAIL.trim().toLowerCase();
  const existing = await users.findOne({ email });

  if (existing) {
    console.log(`An account already exists for ${email}; no changes were made.`);
  } else {
    await users.insertOne({
      name: (ADMIN_SEED_NAME || "Reyalo Admin").trim(),
      email,
      passwordHash: await bcrypt.hash(ADMIN_SEED_PASSWORD, 12),
      role: "admin",
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Admin account created for ${email}. Remove ADMIN_SEED_PASSWORD from .env.local after setup.`);
  }
} catch (error) {
  console.error("Could not create the admin account:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
