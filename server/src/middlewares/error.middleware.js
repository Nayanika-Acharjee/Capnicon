const errorHandler = (err, req, res, next) => {

    console.error("ERROR:", err);

    // Default
    let statusCode = err.statusCode || 500;
    let message =
        err.message || "Internal Server Error";

    // Mongoose invalid ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format";
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((error) => error.message)
            .join(", ");
    }

    // Duplicate MongoDB key
    if (err.code === 11000) {
        statusCode = 409;

        const field =
            Object.keys(err.keyValue)[0];

        message = `${field} already exists`;
    }

    // JWT errors
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid access token";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Access token expired";
    }

    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
    });
};

export default errorHandler;