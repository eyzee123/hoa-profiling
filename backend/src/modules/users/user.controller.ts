import { Request, Response } from 'express';
import UserService from './user.service.js';
import { asyncHandler } from '../../middleware/auth.js';

export class UserController {
  getUsers = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const users = await UserService.listUsers(req.user.subdivisionId);

    res.json({
      success: true,
      data: users,
    });
  });

  getUser = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = await UserService.getUserById(id);

    res.json({
      success: true,
      data: user,
    });
  });
}

export default new UserController();
