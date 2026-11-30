import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../schemas/user.schema.js';
import { Model } from 'mongoose';
import {
  compareHashPassword,
  hashPassword,
} from '../services/passwordHashing.js';
import { setUser } from '../services/auth.js';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private UserModel: Model<User>) {}

  async register(createUserDto: CreateUserDto) {
    const { name, email, password } = createUserDto;
    if (!name || !email || !password) {
      throw new Error('All fields are required');
    }
    const hashedPassword = await hashPassword(password);
    try {
      const createdUser = new this.UserModel({
        ...createUserDto,
        password: hashedPassword,
      });
      const user = (await createdUser.save()).toJSON();
      const { password, ...restOfTheUser } = user;
      const token = setUser(restOfTheUser);
      return { user: { ...restOfTheUser, token } };
    } catch (error) {
      throw new Error(`Error while registering user: ${error}`);
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    if (!email || !password) {
      throw new Error('All fields are required');
    }
    try {
      const user = await this.UserModel.findOne({ email });
      if (!user) {
        throw new Error('User is not registered');
      }
      const { password: hashedPassword, ...restOfTheUser } = user.toJSON();
      const comparedHashPassword = await compareHashPassword(
        password,
        hashedPassword,
      );
      if (!comparedHashPassword) {
        throw new Error('Incorrect password');
      }
      const token = setUser(restOfTheUser);
      return { user: { ...restOfTheUser, token } };
    } catch (error) {
      throw new Error(`Error while login user: ${error}`);
    }
  }

  async findAll() {
    try {
      const users = await this.UserModel.find({}).select('-password');
      return { users };
    } catch (error) {
      throw new Error(`Error while fetching users: ${error}`);
    }
  }

  async findOne(id: string) {
    try {
      const user = await this.UserModel.findOne({ _id: id }).select(
        '-password',
      );
      if (!user) {
        throw new Error('User not found');
      }
      return { user };
    } catch (error) {
      throw new Error(`Error while fetching user: ${error}`);
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const { password, ...restOfTheUser } = updateUserDto;
    try {
      const updatedUser = await this.UserModel.findOneAndUpdate(
        { _id: id },
        { ...restOfTheUser },
        { returnDocument: 'after' },
      ).select('-password');
      if (!updatedUser) {
        throw new Error('User not found');
      }
      return { user: updatedUser };
    } catch (error) {
      throw new Error(`Error while updating user: ${error}`);
    }
  }

  async remove(id: string) {
    try {
      const deletedUser = await this.UserModel.findOneAndDelete({ _id: id });
      if (!deletedUser) {
        throw new Error('User not found');
      }
      return 'User deleted';
    } catch (error) {
      throw new Error(`Error while deleting user: ${error}`);
    }
  }
}
