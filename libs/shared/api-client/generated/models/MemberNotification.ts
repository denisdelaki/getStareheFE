/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * MBR-NTF-001 / MBR-NTF-002: Member in-app notification representation.
 */
export type MemberNotification = {
    readonly id: string;
    title: string;
    message: string;
    notificationType: string;
    isRead: boolean;
    readAt: string | null;
    actionUrl?: string;
    readonly createdAt: string;
};

