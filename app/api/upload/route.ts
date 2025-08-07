import { NextResponse } from 'next/server';
import { initializeApp, getApps, cert, ServiceAccount } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

// Initialize Firebase Admin SDK
if (!getApps().length) {
  try {
    // Use environment variables for credentials
    const serviceAccount: ServiceAccount = {
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
      privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!
    };

    initializeApp({
      credential: cert(serviceAccount),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
    });
  } catch (error) {
    console.error('Failed to initialize Firebase Admin:', error);
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const projectId = formData.get('projectId')?.toString();
    const phaseId = formData.get('phaseId')?.toString();
    const folder = formData.get('folder')?.toString();
    const fileField = formData.get('file') as File | null;

    if (!projectId || !phaseId || !folder || !fileField) {
      return NextResponse.json({ error: 'Missing projectId, phaseId, folder or file' }, { status: 400 });
    }

    const arrayBuffer = await fileField.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const timestamp = Date.now();
    const filename = `${timestamp}_${fileField.name}`;
    const destPath = `${projectId}/${phaseId}/${folder}/${filename}`;

    const bucket = getStorage().bucket();
    const file = bucket.file(destPath);

    await file.save(buffer, {
      metadata: {
        contentType: fileField.type,
      },
    });

    await file.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destPath}`;
    console.log('File uploaded successfully:', publicUrl);
    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error('Upload route error:', err);
    const message = err instanceof Error ? err.message : 'Unknown upload error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}