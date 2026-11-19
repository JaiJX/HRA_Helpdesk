import {S3Client, PutObjectCommand, GetObjectCommand} from "@aws-sdk/client-s3";

export const s3 = new S3Client({
    region: process.env.AWS_REGION,
    endpoint: "s3://hrabucket",
    //credentials: "",
});

export async function putArticle(key:string, body:unknown) {
    await s3.send(
        new PutObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
            Body: JSON.stringify(body),
            ContentType: "application/json",
        })
    );
}

export async function getArticle<T = unknown>(key:string) {
    const res = await s3.send(new GetObjectCommand({Bucket: process.env.S3_BUCKET, Key: key}));
    const text = await res.Body!.transformToString();
    return JSON.parse(text) as T;
}
