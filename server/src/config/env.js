const dotenv = require("dotenv");
dotenv.config({ quiet: true });
dotenv.config({ path: ".env.local", quiet: true });
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw Error("Configure a JWT_SECRET of at least 32 characters");
