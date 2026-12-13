import express from "express"
import cors from 'cors'
import 'dotenv/config'
import connectDB from "./config/mongodb.js"
import connectCloudinary from "./config/cloudinary.js"
import userRouter from "./routes/userRoute.js"
import doctorRouter from "./routes/doctorRoute.js"
import adminRouter from "./routes/adminRoute.js"
import slotRouter from "./routes/slotRoute.js"
import reviewRouter from "./routes/reviewRoute.js"
import moderationRouter from "./routes/moderationRoute.js"
import authRouter from "./routes/authRoute.js"
import locationRouter from "./routes/locationRoute.js"
import notificationRouter from "./routes/notificationRoute.js"
import documentRouter from "./routes/documentRoute.js"
import safetyRouter from "./routes/safetyRoute.js"
import appointmentSafetyRouter from "./routes/appointmentSafetyRoute.js"
import patientManagementRouter from "./routes/patientManagementRoute.js"
import supportTicketRouter from "./routes/supportTicketRoute.js"
import treatmentRouter from "./routes/treatmentRoute.js"
import p1Router from "./routes/p1Route.js"
import auditRouter from "./routes/auditRoute.js"
import expansionRouter from "./routes/expansionRoute.js"
import billingRouter from "./routes/billingRoute.js"

// app config
const app = express()
const port = process.env.PORT || 4000
connectCloudinary()

const databaseReady = connectDB()

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

const failedAttempts = new Map()
app.use('/api/auth', (req, res, next) => {
  const key = req.ip || 'unknown'
  const now = Date.now()
  const entry = failedAttempts.get(key)
  if (entry && entry.count >= 10 && now - entry.startedAt < 15 * 60 * 1000) {
    return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' })
  }
  if (!entry || now - entry.startedAt >= 15 * 60 * 1000) {
    failedAttempts.set(key, { count: 1, startedAt: now })
  } else {
    entry.count += 1
  }
  next()
})

const loginAttempts = new Map()
app.use(['/api/user/login','/api/user/register','/api/doctor/login','/api/admin/login'], (req, res, next) => {
  const key = `${req.ip || 'unknown'}:${req.originalUrl}`
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (entry && entry.count >= 20 && now - entry.startedAt < 15 * 60 * 1000) {
    return res.status(429).json({ success: false, message: 'Too many authentication requests. Please try again later.' })
  }
  if (!entry || now - entry.startedAt >= 15 * 60 * 1000) {
    loginAttempts.set(key, { count: 1, startedAt: now })
  } else {
    entry.count += 1
  }
  next()
})

// middlewares
app.use(express.json())

const parseAllowedOrigins = () => {
  const envOrigins = process.env.ALLOWED_ORIGINS
  if (envOrigins) {
    return envOrigins.split(',').map((origin) => origin.trim()).filter(Boolean)
  }

  return [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://localhost:5176',
    'http://localhost:4173',
    'https://jalna-care.vercel.app',
    'https://jalna-care-if96tq817-abhikawles-projects.vercel.app',
    'https://jalna-care-1.onrender.com'
  ]
}

const allowedOrigins = parseAllowedOrigins()

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
      return
    }

    console.log('Blocked CORS origin:', origin)
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'token', 'dToken', 'aToken', 'x-auth-token', 'd-token', 'a-token']
}))

// api endpoints
app.use("/api/user", userRouter)
app.use("/api/auth", authRouter)
app.use("/api/admin", adminRouter)
app.use("/api/doctor", doctorRouter)
app.use("/api/slot", slotRouter)
app.use("/api/review", reviewRouter)
app.use("/api/moderation", moderationRouter)
app.use("/api/location", locationRouter)
app.use("/api/notifications", notificationRouter)
app.use("/api/documents", documentRouter)
app.use("/api/safety", safetyRouter)
app.use("/api/appointment-safety", appointmentSafetyRouter)
app.use("/api/patient", patientManagementRouter)
app.use("/api/support", supportTicketRouter)
app.use("/api/treatment", treatmentRouter)
app.use("/api/p1", p1Router)
app.use("/api/audit", auditRouter)
app.use("/api/expansion", expansionRouter)
app.use("/api/billing", billingRouter)
app.use(express.json())

app.get("/", (req, res) => {
  res.send("API Working")
});

app.get("/health", (_req, res) => {
  res.status(process.env.MONGO_READY === 'true' ? 200 : 503).json({
    success: process.env.MONGO_READY === 'true',
    database: process.env.MONGO_READY === 'true' ? 'ready' : 'not-ready'
  })
});

try {
  await databaseReady
  process.env.MONGO_READY = 'true'
} catch (error) {
  console.error('Database startup failed. The API is entering degraded mode.')
  if (!process.env.VERCEL && !process.env.NETLIFY) {
    process.exit(1)
  }
}

if (!process.env.VERCEL && !process.env.NETLIFY) {
  const maxAttempts = 10

  function tryListen(p, attemptsLeft) {
    const server = app.listen(p, () => console.log(`Server started on PORT:${p}`))

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        if (attemptsLeft > 0) {
          console.warn(`Port ${p} is in use, trying port ${p + 1} (${attemptsLeft} attempts left)`)
          tryListen(p + 1, attemptsLeft - 1)
        } else {
          console.error(`All attempts failed. Port ${port} and the next ${maxAttempts} ports are in use.`)
          process.exit(1)
        }
      } else {
        console.error('Server error:', err)
        process.exit(1)
      }
    })
  }

  tryListen(Number(port), maxAttempts)
}

export default app
