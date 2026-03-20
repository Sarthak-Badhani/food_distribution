require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const expressSession = require("express-session");
const MongoStore = require("connect-mongo");
const driverRouter = require("./routes/driverRouter");
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
const cors = require("cors");

app.set("trust proxy", 1); // ensures secure cookies behind proxy (important if deployed)

app.use(
  cors({
    origin: [/http:\/\/localhost:\d+$/], // allow any localhost port
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

const userRouter = require("./routes/userRouter");
// Middlewares
app.use(
  expressSession({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax", 
      maxAge: 1000 * 60 * 60, // 1 hour
      secure: false 
    },
  })
);

// CHECK — helps verify that session is created
app.use((req, res, next) => {
  console.log("Session data:", req.session);
  next();
});

//MongoConnection
connectDB();
//surpressingwarnings
process.removeAllListeners("warning");
//assigning routes
app.use("/kindMeal", userRouter);
app.use("/api/driver", driverRouter);
app.use("/api", require("./routes/userRouter"));


// ✅ OPTIONAL: test endpoint to check session persistence
app.get("/session-check", (req, res) => {
  res.json({ session: req.session });
});

app.listen(process.env.PORT, (err) => {
  if (!err) console.log(`Server Started at ${process.env.PORT} `);
  else {
    console.log(err.message);
  }
});
