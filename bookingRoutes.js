import { Router } from "express";
import { createBooking, getUserBookings, cancelBooking } from "./controllers/bookingController.js";
import { isLoggedIn } from "./middleware.js";

const bookingRouter = Router();

bookingRouter.post('/:listingId', isLoggedIn, createBooking);
bookingRouter.get('/', isLoggedIn, getUserBookings);
bookingRouter.put('/:id/cancel', isLoggedIn, cancelBooking);

export default bookingRouter;
