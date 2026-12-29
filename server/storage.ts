import { imageSource } from "../shared/catalog-images";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ENV } from "./_core/env";

function getR2Config() {
  const endpoint = ENV.r2Endpoint;
  const accessKeyId = ENV.r2AccessKeyId;
  const secretAccessKey = ENV.r2SecretAccessKey;
  const bucket = ENV.r2Bucket;

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error(
      "R2 config missing: set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET",
    );
  }

  return {
    endpoint: endpoint.replace(/\/+$/, ""),
    accessKeyId,
    secretAccessKey,
    bucket,
  };
}

function getR2Client() {
  const { endpoint, accessKeyId, secretAccessKey } = getR2Config();
  return new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<{ key: string; url: string }> {
  const { bucket } = getR2Config();
  const client = getR2Client();
  const key = appendHashSuffix(normalizeKey(relKey));

  try {
    await client.send(new PutObjectCommand({
      Bucket: bucket, Key: key, Body: data, ContentType: contentType,
    }));
  } finally {
    client.destroy();
  }

  return { key, url: `/storage/${key}` };
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: `/storage/${key}` };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const { bucket } = getR2Config();
  const client = getR2Client();
  const key = normalizeKey(relKey);

  return getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 3600 },
  );
}

/** Read a public listing photo only, bounded before buffering. */
export async function readCatalogPhoto(source: string): Promise<Buffer> {
  if (imageSource(source) !== "stored") throw new Error("Invalid catalog photo");
  const key = source.replace(/^\/(?:manus-storage|storage)\//, "");
  const client = getR2Client();
  try {
    const file = await client.send(new GetObjectCommand({ Bucket: getR2Config().bucket, Key: key }),
      { abortSignal: AbortSignal.timeout(6000) });
    if (!file.Body || !file.ContentLength || file.ContentLength > 12 * 1024 * 1024) {
      if (file.Body && "destroy" in file.Body) file.Body.destroy();
      throw new Error("Invalid photo size");
    }
    return Buffer.from(await file.Body.transformToByteArray());
  } finally {
    client.destroy();
  }
}

// Called only after matching the stored owner mapping and the single-design delivery key.
export async function readDesignObject(key:string) {
  if (!/^digital-art\/[a-f0-9-]{36}\/[A-Z0-9-]+_[a-f0-9]{8}\.zip$/.test(key)) throw Error("Unsupported design");
  const client=getR2Client();
  try {
    const file=await client.send(new GetObjectCommand({Bucket:getR2Config().bucket,Key:key}),
      {abortSignal:AbortSignal.timeout(14000)});
    if(!file.Body || !file.ContentLength || file.ContentLength>24_000_000){
      if(file.Body && "destroy" in file.Body)file.Body.destroy();
      throw Error("Invalid file size");
    }
    return await file.Body.transformToByteArray();
  } finally {client.destroy()}
}
