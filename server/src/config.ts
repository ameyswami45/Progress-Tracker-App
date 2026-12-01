// Reads every environment variable the server needs, in one place.
// If a required one is missing, the server refuses to start and says which.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name} (check server/.env)`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongodbUri: required("MONGODB_URI"),
  jwtSecret: required("JWT_SECRET"),
  appPasswordHash: required("APP_PASSWORD_HASH"),
  // Websites allowed to call this API from a browser. Comma-separated for more than one.
  clientOrigins: (process.env.CLIENT_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim()),
};
