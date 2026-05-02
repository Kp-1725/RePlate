import bcrypt from "bcryptjs";
import { getCollections, getNextSequence } from "@workspace/db";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { signToken } from "../middlewares/auth";
import { serializeUser, type SerializableUser } from "../utils/serializers";

export async function registerUser(input: unknown) {
  const parsed = RegisterBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: "Invalid input",
      details: parsed.error,
    };
  }

  const { name, email, password, role, organizationName, lat, lng } =
    parsed.data;
  const { users } = await getCollections();

  const existing = await users.findOne({ email });
  if (existing) {
    return {
      ok: false as const,
      status: 409,
      error: "Email already registered",
    };
  }

  const user = {
    id: await getNextSequence("users"),
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    organizationName: organizationName ?? null,
    lat: lat ?? null,
    lng: lng ?? null,
    createdAt: new Date(),
  };

  await users.insertOne(user);

  return {
    ok: true as const,
    user: serializeUser(user as SerializableUser),
    token: signToken(user.id, user.role),
  };
}

export async function loginUser(input: unknown) {
  const parsed = LoginBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input" };
  }

  const { email, password } = parsed.data;
  const { users } = await getCollections();
  const user = await users.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { ok: false as const, status: 401, error: "Invalid credentials" };
  }

  return {
    ok: true as const,
    user: serializeUser(user as SerializableUser),
    token: signToken(user.id, user.role),
  };
}

export async function getCurrentUser(userId: number) {
  const { users } = await getCollections();
  const user = await users.findOne({ id: userId });

  if (!user) {
    return null;
  }

  return serializeUser(user as SerializableUser);
}

export async function listUsers() {
  const { users } = await getCollections();
  const records = await users
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  return records.map((user) => serializeUser(user as SerializableUser));
}
