const bucketUrl = process.env.S3_ENDPOINT + '/' + process.env.S3_BUCKET
const attempts = 75
const delayMs = 2000

for (let attempt = 0; attempt < attempts; attempt++) {
    try {
        const response = await fetch(bucketUrl, {method: 'HEAD', signal: AbortSignal.timeout(2000)})
        if (response.ok) process.exit(0)
    } catch {
        // S3 is still starting; retry below.
    }
    await new Promise(resolve => setTimeout(resolve, delayMs))
}
throw Error('Test S3 bucket is not ready')
