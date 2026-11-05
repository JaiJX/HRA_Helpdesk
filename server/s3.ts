import {S3Client, PutObjectCommand, GetObjectCommand} from "@aws-sdk/client-s3";

export const s3 = new S3Client({
    region: process.env.AWS_REGION,
    endpoint: "http://hraarticles.s3.localhost.localstack.cloud:4566/",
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
    const res = await s3.send(new GetObjectCommand({Bucket, Key:key}));
    const text = await res.Body!.transformToString();
    return JSON.parse(text) as T;
}
