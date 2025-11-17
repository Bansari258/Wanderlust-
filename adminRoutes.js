import { Router } from "express";
import { getAdminDashboard, getAllUsers, updateUserRole, deleteUser, getAllListings, deleteListing } from "./controllers/adminController.js";
import { isAdmin } from "./middleware.js";

const adminRouter = Router();

adminRouter.get('/dashboard', isAdmin, getAdminDashboard);
adminRouter.get('/users', isAdmin, getAllUsers);
adminRouter.post('/users/:id/role', isAdmin, updateUserRole);
adminRouter.delete('/users/:id', isAdmin, deleteUser);
adminRouter.get('/listings', isAdmin, getAllListings);
adminRouter.delete('/listings/:id', isAdmin, deleteListing);

export default adminRouter;
