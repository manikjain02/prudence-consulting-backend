import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
}

const secret = 'nest-todo';

const setUser = (user: IUser) => {
  return jwt.sign(user, secret);
};

const getUser = (token: string) => {
  if (!token) return 'Please Login';
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
};

export { setUser, getUser };
