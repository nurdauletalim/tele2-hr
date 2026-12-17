for(let i=0;i<75;i++){
 try {
  const response=await fetch(process.env.S3_ENDPOINT+'/'+process.env.S3_BUCKET,{method:'HEAD',signal:AbortSignal.timeout(2000)})
  if(response.ok)process.exit(0)
 } catch {}
 await new Promise(resolve=>setTimeout(resolve,2000))
}
throw Error('Test S3 bucket is not ready')
