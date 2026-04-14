const express = require('express')
const cors = require('cors')
const { query } = require('./db')
const Queue = require('bull')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

const analyzeQueue = new Queue('image-analysis', process.env.REDIS_URL)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/analyze', async (req, res) => {
  const { imageName, userId } = req.body
  if (!imageName || !userId) {
    return res.status(400).json({ error: 'imageName and userId required' })
  }
  const job = await analyzeQueue.add({ imageName, userId })
  res.json({ jobId: job.id })
})

app.get('/api/result/:jobId', async (req, res) => {
  const job = await analyzeQueue.getJob(req.params.jobId)
  if (!job) return res.status(404).json({ error: 'Job not found' })
  const state = await job.getState()
  const result = job.returnvalue
  res.json({ state, result })
})

app.get('/api/history', async (req, res) => {
  const { userId } = req.query
  if (!userId) return res.status(400).json({ error: 'userId required' })
  const dbRes = await query(
    'SELECT * FROM analyses WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  )
  res.json(dbRes.rows)
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`))