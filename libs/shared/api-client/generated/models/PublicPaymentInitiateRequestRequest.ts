/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MethodEnum } from './MethodEnum';
/**
 * PUB-PAY-001: Initiate payment checkout intent.
 */
export type PublicPaymentInitiateRequestRequest = {
    bookingId?: string | null;
    orderId?: string | null;
    method?: MethodEnum;
    phoneNumber?: string;
    returnUrl?: string;
};

