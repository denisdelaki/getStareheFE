/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * MEM-FAV-001 / MEM-FAV-002: Member saved favorite item representation.
 */
export type MemberFavorite = {
    readonly id: string;
    category?: string;
    itemId?: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    rate?: string;
    link?: string;
    metadata?: Record<string, any>;
    readonly createdAt: string;
};

