export const env = {
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
  allowedOrigin: process.env.FRONT_ORIGIN || "http://localhost:4200"
};
