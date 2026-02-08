import { Request, Response } from 'express';
import HomeownerService, { CreateHomeownerDTO } from './homeowner.service.js';
import { asyncHandler } from '../../middleware/auth.js';

export class HomeownerController {
  create = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const data: CreateHomeownerDTO = {
      ...req.body,
      subdivisionId: req.user.subdivisionId,
    };

    const homeowner = await HomeownerService.createHomeowner(data);

    res.status(201).json({
      success: true,
      message: 'Homeowner created successfully',
      data: homeowner,
    });
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const skip = parseInt(req.query.skip as string) || 0;
    const take = parseInt(req.query.take as string) || 20;

    const result = await HomeownerService.listHomeowners(
      req.user.subdivisionId,
      skip,
      take
    );

    res.json({
      success: true,
      data: result.data,
      pagination: {
        total: result.total,
        skip,
        take,
      },
    });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const homeowner = await HomeownerService.getHomeowner(id);

    res.json({
      success: true,
      data: homeowner,
    });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data: Partial<CreateHomeownerDTO> = req.body;

    const homeowner = await HomeownerService.updateHomeowner(id, data);

    res.json({
      success: true,
      message: 'Homeowner updated successfully',
      data: homeowner,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await HomeownerService.deleteHomeowner(id);

    res.json({
      success: true,
      message: 'Homeowner deleted successfully',
    });
  });
}

export default new HomeownerController();
