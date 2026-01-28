---
description: Set up secure direct-to-S3 file uploads using presigned URLs with explicit trust boundaries and safety constraints.
---

## Mission

Enable clients to upload files **directly to AWS S3** using presigned URLs, while keeping credentials secure and enforcing clear authorization boundaries.

This workflow separates:
- **Upload authorization**
- **File transfer**
- **Post-upload validation**

---

## Trust Boundaries (Critical)

- **Authoritative step:** Server-generated presigned URL
- **Non-authoritative step:** Client-side upload success

A successful upload does **not** mean the file is valid, safe, or accepted by the application.

---

## 1. Install AWS SDK

Install required AWS SDK packages:

```sh
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

---

## 2. Create Presigned Upload URL (Server-Side)

Generate presigned URLs **only on the server**.

### Key principles:
- Do not expose AWS credentials
- Do not trust client-provided filenames
- Scope uploads to a controlled prefix

Example (Next.js Server Action):

```ts
'use server'

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function getUploadUrl(contentType: string) {
  const key = `uploads/${randomUUID()}`;

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, {
    expiresIn: 3600, // 1 hour
  });

  return { url, key };
}
```

### Notes

- Object keys are generated server-side
- User filenames should be stored separately as metadata if needed
- Consider validating `contentType` before issuing the URL

---

## 3. Upload from Client (Direct PUT)

Use the presigned URL to upload directly to S3.

```tsx
async function handleUpload(file: File) {
  const { url, key } = await getUploadUrl(file.type);

  await fetch(url, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  });

  return key;
}
```

---

## 4. S3 Bucket Configuration (Required)

### CORS

Configure CORS to allow `PUT` from your frontend origin.

Example:
- Allowed methods: `PUT`
- Allowed origins: your domain(s)
- Allowed headers: `Content-Type`

---

## 5. Post-Upload Handling (Important)

In most applications, uploads require follow-up steps:

- Associate the object key with a database record
- Validate file type and size
- Scan files if accepting untrusted uploads
- Move files out of a staging prefix if approved

Do not treat upload success as final acceptance.

---

## 6. Security Considerations

- Use short expiration times
- Restrict bucket IAM permissions to required actions only
- Avoid public-read ACLs
- Prefer private buckets with controlled access paths

---

## Completion Criteria

This workflow is complete when:

- Clients can upload files without exposing AWS credentials
- Presigned URLs are generated server-side only
- Uploads are scoped, time-limited, and reviewable
- Post-upload validation or handling is defined
