import { Router } from "express";
import { getHostDashboard, getHostListings, getHostBookings, updateBookingStatus } from "./controllers/hostController.js";
import { isHost } from "./middleware.js";

const hostRouter = Router();

hostRouter.get('/dashboard', isHost, getHostDashboard);
hostRouter.get('/listings', isHost, getHostListings);
hostRouter.get('/bookings', isHost, getHostBookings);
hostRouter.post('/bookings/:id/update', isHost, updateBookingStatus);

export default hostRouter;
