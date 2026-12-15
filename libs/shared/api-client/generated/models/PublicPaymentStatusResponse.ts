/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * PUB-PAY-002: Poll payment transaction status.
 */
export type PublicPaymentStatusResponse = {
    paymentId: string;
    reference: string;
    status: string;
    amountMinor: number;
    currency: string;
    readonly isCompleted: boolean;
    failureReason: string;
};

