import { User } from "../models/user.model"; // adjust path & type

declare global {
  namespace Express {
    interface Request {
      user?: User; // or `string` / `any` depending on your auth setup
    }
  }
}
