import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import methodOverride from 'method-override';
import ejsMate from 'ejs-mate'
import { errorHandler } from './error.js';
import router from './route.js';
import flash from 'connect-flash'
import session from 'express-session'
import passport from 'passport';
import LocalStrategy from 'passport-local'
import User from './models/user.js';
import dotenv from 'dotenv'
import Listing from './models/listing.js';
import MongoStore from 'connect-mongo';
import hostRouter from './hostRoutes.js';
import adminRouter from './adminRoutes.js';
import bookingRouter from './bookingRoutes.js';
const app = express();
app.use(express.json());

dotenv.config()


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

mongoose
    .connect('mongodb://localhost:27017/airbnb', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(3000, () => {
            console.log('server is running on port 3000');
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });

app.use(methodOverride('_method'))
app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"))
app.set(express.static(path.join(__dirname, "public")))
app.use(express.urlencoded({ extended: true }));
app.use(errorHandler)
app.use(session({
    secret: 'airbnb clone', resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: 'mongodb://127.0.0.1:27017/airbnbClone',
        touchAfter: 24 * 3600
    }),
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24,
    },
}))
app.use(flash())

app.use(passport.initialize())
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.curUser = req.user
    next();
})



app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.use('/listings', router);
app.use('/host', hostRouter);
app.use('/admin', adminRouter);
app.use('/bookings', bookingRouter);
app.use('/user/bookings', bookingRouter);


