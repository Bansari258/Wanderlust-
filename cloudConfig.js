import cloudinary from "cloudinary";
import CloudinaryStorage from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from 'dotenv';

dotenv.config();

// Configure cloudinary v2
cloudinary.v2.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

export const storage = new CloudinaryStorage({
    cloudinary: cloudinary,  // Pass the whole cloudinary object, not cloudinary.v2
    params: {
        folder: "wanderlust_DEV",
        allowedFormats: ["png", "jpg", "jpeg"],
    },
});

export const upload = multer({ storage });