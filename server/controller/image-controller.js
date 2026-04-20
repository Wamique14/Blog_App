import mongoose from 'mongoose';

let gfs;
let gridfsBucket;

// 🔥 Initialize when DB connects
mongoose.connection.once('open', () => {
    const db = mongoose.connection.db;

    gridfsBucket = new mongoose.mongo.GridFSBucket(db, {
        bucketName: 'photos'   // ⚠️ must match upload.js
    });

    gfs = db.collection('photos.files'); // ⚠️ correct collection

    console.log("✅ GridFS ready");
});

// ✅ Upload
export const uploadImage = (req, res) => {
    try {
        if (!req.file) {
            return res.status(404).json("File not found");
        }

        console.log("UPLOADED FILE:", req.file.filename);

        const imageUrl = `http://localhost:8000/file/${req.file.filename}`;
        return res.status(200).json(imageUrl);

    } catch (error) {
        console.log("UPLOAD ERROR:", error);
        return res.status(500).json({ msg: error.message });
    }
};

// ✅ Get Image
export const getImage = async (req, res) => {
    try {
        const filename = req.params.filename;

        const file = await gfs.findOne({ filename });

        if (!file) {
            return res.status(404).json("File not found");
        }

        const readStream = gridfsBucket.openDownloadStream(file._id);
        readStream.pipe(res);

    } catch (error) {
        console.log("GET IMAGE ERROR:", error);
        res.status(500).json({ msg: error.message });
    }
};