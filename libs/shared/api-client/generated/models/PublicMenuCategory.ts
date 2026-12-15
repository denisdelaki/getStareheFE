/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PublicMenuItem } from './PublicMenuItem';
/**
 * PUB-DIN-001: Menu category grouping dishes for public diner view.
 */
export type PublicMenuCategory = {
    id: string;
    name: string;
    slug: string;
    description: string;
    items: Array<PublicMenuItem>;
};

