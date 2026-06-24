import { Request, Response, NextFunction } from 'express';
import { Model } from 'mongoose';
import { APIFeatures } from '../utils/apiFeatures';
import Activity from '../models/activity.model';

const logActivity = async (action: 'Create' | 'Update' | 'Delete', moduleName: string, docId: string, req: Request) => {
  try {
    await Activity.create({
      action,
      module: moduleName,
      details: `${action}d record in ${moduleName} (ID: ${docId})`,
      user: (req as any).user?._id
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

export const createOne = (Model: Model<any>) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await Model.create(req.body);
    await logActivity('Create', Model.modelName, String(doc._id), req);
    res.status(201).json({ status: 'success', data: doc });
  } catch (error) {
    next(error);
  }
};

export const getOne = (Model: Model<any>, popOptions?: any) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    let query = Model.findById(req.params.id);
    if (popOptions) query = query.populate(popOptions);
    const doc = await query;

    if (!doc) {
      return res.status(404).json({ message: 'No document found with that ID' });
    }
    res.status(200).json({ status: 'success', data: doc });
  } catch (error) {
    next(error);
  }
};

export const getAll = (Model: Model<any>, searchFields: string[] = [], popOptions?: any) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const features = new APIFeatures(Model.find(), req.query)
      .filter()
      .search(searchFields)
      .sort()
      .paginate();

    if (popOptions) features.query = features.query.populate(popOptions);

    const docs = await features.query;
    
    // Get total count for pagination metadata
    const countFeatures = new APIFeatures(Model.find(), req.query).filter().search(searchFields);
    const total = await countFeatures.query.countDocuments();

    res.status(200).json({
      status: 'success',
      results: docs.length,
      total,
      data: docs
    });
  } catch (error) {
    next(error);
  }
};

export const updateOne = (Model: Model<any>) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!doc) {
      return res.status(404).json({ message: 'No document found with that ID' });
    }
    await logActivity('Update', Model.modelName, String(doc._id), req);
    res.status(200).json({ status: 'success', data: doc });
  } catch (error) {
    next(error);
  }
};

export const deleteOne = (Model: Model<any>) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'No document found with that ID' });
    }
    await logActivity('Delete', Model.modelName, String(req.params.id), req);
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};
