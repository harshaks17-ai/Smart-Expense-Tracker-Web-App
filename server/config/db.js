const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // This process.env line must be here to read your local .env file safely
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection breakdown: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;