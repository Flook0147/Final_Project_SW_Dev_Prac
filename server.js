const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors')
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const mongoSanitize = require('@exortek/express-mongo-sanitize')
const helmet = require('helmet')
const {xss} = require('express-xss-sanitizer')
const rateLimit = require('express-rate-limit')
const swaggerJsDoc = require('swagger-jsdoc')
const swaggerUI = require('swagger-ui-express')

//Load env vars
dotenv.config({ path: './config/config.env' });

connectDB();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173", // your React app URL
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.set('query parser', 'extended');
app.use(mongoSanitize());
app.use(helmet());
app.use(xss())

const hospitals = require('./routes/hospitals');
const auth = require('./routes/auth');
const appointments = require('./routes/appointments');
const limiter = rateLimit({
  windowsMs : 10*60*1000,
  max : 100
})
const swaggerOption = {
  swaggerDefinition : {
    openapi : '3.0.0',
    info : {
      title : 'Library API',
      version : '1.0.0',
      description : 'A simple Express VacQ API'
    },
    servers : [
      {
        url : 'http://localhost:5000/api/v1'
      }
    ]
  },
  apis : ['./routes/*.js'],
};
const swaggerDocs = swaggerJsDoc(swaggerOption);
app.use(limiter)
app.use('/api/v1/hospitals', hospitals);
app.use('/api/v1/auth', auth);
app.use('/api/v1/appointments', appointments);
app.use('/api-docs',swaggerUI.serve, swaggerUI.setup(swaggerDocs));

const PORT = process.env.PORT || 5000;

// app.get("/", (req, res) => {
//   res.send("🚀 API root is working");
// });

// app.get("/test", (req, res) => {
//   res.json({ message: "Test route works!" });
// });

const server = app.listen(PORT, console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));

process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    //Close server & exit process
    server.close(() => process.exit(1));
});