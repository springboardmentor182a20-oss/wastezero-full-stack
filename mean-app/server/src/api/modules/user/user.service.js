import User from "./user.model.js";
import bcrypt from "bcryptjs";

export const createUser = async (data) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const user = new User({ ...data, password: hashedPassword });
  return await user.save();
};

export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};
