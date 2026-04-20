import mongoose from 'mongoose';

const Connection = async (username, password) => {
    const URL = `mongodb://${username}:${password}@ac-guq779y-shard-00-00.4mhygsi.mongodb.net:27017,ac-guq779y-shard-00-01.4mhygsi.mongodb.net:27017,ac-guq779y-shard-00-02.4mhygsi.mongodb.net:27017/blog?ssl=true&replicaSet=atlas-l3jsqb-shard-0&authSource=admin&appName=BlogApp`;
    //                                                                                                              👆 THIS FIX

    try {
        await mongoose.connect(URL);

        console.log("Database connected successfully");
        console.log("DB NAME:", mongoose.connection.name); // should be 'blog'

    } catch (error) {
        console.log("DB ERROR:", error);
    }
};

export default Connection;