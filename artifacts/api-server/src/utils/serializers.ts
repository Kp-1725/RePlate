export interface SerializableUser {
  id: number;
  name: string;
  email: string;
  role: string;
  organizationName?: string | null;
  lat?: number | null;
  lng?: number | null;
  createdAt: Date;
}

export function serializeUser(user: SerializableUser) {
  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
  };
}
