import { Request, Response } from 'express';
import AuthService, { LoginRequest, RegisterRequest } from './auth.service.js';
import { asyncHandler } from '../../middleware/auth.js';

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const data: RegisterRequest = req.body;
    const result = await AuthService.register(data);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const data: LoginRequest = req.body;
    const result = await AuthService.login(data);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      data: req.user,
    });
  });
}

export default new AuthController();
