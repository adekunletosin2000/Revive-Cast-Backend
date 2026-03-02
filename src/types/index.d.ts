import { UserDocument } from '../models/User'; // Adjust based on your model export

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument; 
    }
  }
}