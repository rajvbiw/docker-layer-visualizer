const Docker = require('dockerode')
const socketStr = process.env.DOCKER_HOST ? process.env.DOCKER_HOST.replace('unix://', '') : '/var/run/docker.sock';
const docker = new Docker({ socketPath: socketStr })

async function analyzeImage(imageName) {
  await new Promise((resolve, reject) => {
    docker.pull(imageName, (err, stream) => {
      if (err) return reject(err);
      docker.modem.followProgress(stream, onFinished, onProgress);
      function onFinished(err, output) {
        if (err) reject(err);
        else resolve(output);
      }
      function onProgress(event) {}
    });
  });
  
  const image = docker.getImage(imageName)
  const inspect = await image.inspect()
  const layers = inspect.RootFS.Layers || []
  const history = await image.history()
  const layerSizes = []
  for (let i = 0; i < layers.length; i++) {
    layerSizes.push({
      id: layers[i],
      size: history[i]?.Size || 0,
      createdBy: history[i]?.CreatedBy || '',
    })
  }
  const totalSize = layerSizes.reduce((sum, l) => sum + l.size, 0)
  return { imageName, totalSize, layers: layerSizes }
}

function suggestOptimizations(layers) {
  const suggestions = []
  const commands = layers.map(l => l.createdBy)
  const uniqueCommands = new Set(commands)
  if (commands.length !== uniqueCommands.size) {
    suggestions.push('Duplicate RUN commands found. Combine them using && to reduce layers.')
  }
  if (layers.some(l => l.createdBy.includes('apt-get install') && !l.createdBy.includes('clean'))) {
    suggestions.push('Add `rm -rf /var/lib/apt/lists/*` after apt-get to clean cache.')
  }
  if (layers.length > 10) {
    suggestions.push('Image has many layers. Consider using multi-stage builds or --squash.')
  }
  if (layers.some(l => l.createdBy.includes('npm install') && !l.createdBy.includes('--only=production'))) {
    suggestions.push('Run `npm install --only=production` to exclude dev dependencies.')
  }
  return suggestions
}

module.exports = { analyzeImage, suggestOptimizations }