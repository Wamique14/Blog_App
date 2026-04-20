import multer from 'multer';
import mongoose from 'mongoose';
import { GridFsStorage } from 'multer-gridfs-storage';

let upload;

const initUpload = () => {
    const storage = new GridFsStorage({
        db: mongoose.connection.db,
        file: (req, file) => ({
            filename: `${Date.now()}-${file.originalname}`,
            bucketName: 'photos'
        })
    });

    upload = multer({ storage });
};

mongoose.connection.once('open', () => {
    console.log("✅ DB connected → initializing GridFS");
    initUpload();
});

export default (req, res, next) => {
    if (!upload) {
        return res.status(500).json({ msg: "Upload system not ready" });
    }
    return upload.single('file')(req, res, next);
};