import { Request, Response } from 'express';
import PropertyService, { CreatePropertyDTO } from './property.service.js';
import { asyncHandler } from '../../middleware/auth.js';

export class PropertyController {
  create = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const data: CreatePropertyDTO = {
      ...req.body,
      subdivisionId: req.user.subdivisionId,
    };

    const property = await PropertyService.createProperty(data);

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property,
    });
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const skip = parseInt(req.query.skip as string) || 0;
    const take = parseInt(req.query.take as string) || 20;
    const filters = {
      houseStatus: req.query.houseStatus as string,
      ownershipStatus: req.query.ownershipStatus as string,
    };

    const result = await PropertyService.listProperties(
      req.user.subdivisionId,
      filters,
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
    const property = await PropertyService.getProperty(id);

    res.json({
      success: true,
      data: property,
    });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data: Partial<CreatePropertyDTO> = req.body;

    const property = await PropertyService.updateProperty(id, data);

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: property,
    });
  });

  statistics = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false });
    }

    const stats = await PropertyService.getStatistics(req.user.subdivisionId);

    res.json({
      success: true,
      data: stats,
    });
  });
}

export default new PropertyController();
