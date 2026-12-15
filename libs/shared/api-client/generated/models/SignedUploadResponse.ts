/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Pre-signed direct S3 upload URL response.
 */
export type SignedUploadResponse = {
    uploadUrl: string;
    objectKey: string;
    bucket: string;
    expiresIn: number;
};

