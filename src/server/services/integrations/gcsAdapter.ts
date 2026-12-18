import { getEnvConfig } from '../../config/env.ts';

export interface GcsAdapterStatus {
  configured: boolean;
  bucketName: string | null;
  projectId: string | null;
  message: string;
}

/**
 * Google Cloud Storage adapter for student resumes and placement report artifacts.
 * Reports explicit configuration requirements when GCS_BUCKET_NAME is unset.
 */
export function getGcsAdapterStatus(): GcsAdapterStatus {
  const { gcsBucketName, gcpProjectId } = getEnvConfig();
  if (!gcsBucketName) {
    return {
      configured: false,
      bucketName: null,
      projectId: gcpProjectId || null,
      message:
        'Google Cloud Storage adapter is not configured. Set GCS_BUCKET_NAME and GCP_PROJECT_ID to enable signed resume uploads and archival placement exports.',
    };
  }

  return {
    configured: true,
    bucketName: gcsBucketName,
    projectId: gcpProjectId || null,
    message: `Connected to GCS bucket ${gcsBucketName}.`,
  };
}
