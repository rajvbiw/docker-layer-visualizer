const Queue = require('bull')
const { analyzeImage, suggestOptimizations } = require('./dockerParse')
const { query } = require('./db')
require('dotenv').config()

const analyzeQueue = new Queue('image-analysis', process.env.REDIS_URL)

analyzeQueue.process(async (job) => {
  const { imageName, userId } = job.data
  console.log(`Processing ${imageName} for user ${userId}`)
  const analysis = await analyzeImage(imageName)
  const suggestions = suggestOptimizations(analysis.layers)
  const result = { ...analysis, suggestions }
  await query(
    `INSERT INTO analyses (user_id, image_name, total_size, layers_json, suggestions_json, created_at)
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [userId, imageName, analysis.totalSize, JSON.stringify(analysis.layers), JSON.stringify(suggestions)]
  )
  return result
})

console.log('Worker started. Waiting for jobs...')