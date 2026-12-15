/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminBookingCheckInRequest } from '../models/AdminBookingCheckInRequest';
import type { AdminBookingListItem } from '../models/AdminBookingListItem';
import type { AdminKitchenOrder } from '../models/AdminKitchenOrder';
import type { AdminMenuItem } from '../models/AdminMenuItem';
import type { AdminMenuItemCreateUpdateRequest } from '../models/AdminMenuItemCreateUpdateRequest';
import type { AdminRoomCreateRequest } from '../models/AdminRoomCreateRequest';
import type { AdminRoomListItem } from '../models/AdminRoomListItem';
import type { AdminRoomType } from '../models/AdminRoomType';
import type { AdminServiceCreateRequest } from '../models/AdminServiceCreateRequest';
import type { AdminServiceListItem } from '../models/AdminServiceListItem';
import type { AdminServicePublishRequest } from '../models/AdminServicePublishRequest';
import type { AdminTableListItem } from '../models/AdminTableListItem';
import type { AdminTableReservationCreateRequest } from '../models/AdminTableReservationCreateRequest';
import type { AdminTableReservationListItem } from '../models/AdminTableReservationListItem';
import type { AdminTimelineRow } from '../models/AdminTimelineRow';
import type { MemberConsent } from '../models/MemberConsent';
import type { MemberFavorite } from '../models/MemberFavorite';
import type { MemberFavoriteCreateRequest } from '../models/MemberFavoriteCreateRequest';
import type { MemberNotification } from '../models/MemberNotification';
import type { MemberProfile } from '../models/MemberProfile';
import type { MemberReferral } from '../models/MemberReferral';
import type { PatchedAdminKitchenOrderStatusUpdateRequest } from '../models/PatchedAdminKitchenOrderStatusUpdateRequest';
import type { PatchedAdminRoomStatusUpdateRequest } from '../models/PatchedAdminRoomStatusUpdateRequest';
import type { PatchedAdminTableStatusUpdateRequest } from '../models/PatchedAdminTableStatusUpdateRequest';
import type { PatchedMemberConsentUpdateRequest } from '../models/PatchedMemberConsentUpdateRequest';
import type { PatchedMemberProfileUpdateRequest } from '../models/PatchedMemberProfileUpdateRequest';
import type { PatchedPlatformTenantStatusUpdateRequestRequest } from '../models/PatchedPlatformTenantStatusUpdateRequestRequest';
import type { PlatformPlan } from '../models/PlatformPlan';
import type { PlatformTenantDetail } from '../models/PlatformTenantDetail';
import type { PlatformTenantItem } from '../models/PlatformTenantItem';
import type { PlatformTenantStatusUpdateResponse } from '../models/PlatformTenantStatusUpdateResponse';
import type { PublicBookingCreateRequest } from '../models/PublicBookingCreateRequest';
import type { PublicBookingDetail } from '../models/PublicBookingDetail';
import type { PublicBookingQuoteInputRequest } from '../models/PublicBookingQuoteInputRequest';
import type { PublicBookingQuoteOutput } from '../models/PublicBookingQuoteOutput';
import type { PublicExperience } from '../models/PublicExperience';
import type { PublicMenuCategory } from '../models/PublicMenuCategory';
import type { PublicOrderCreateRequest } from '../models/PublicOrderCreateRequest';
import type { PublicOrderDetail } from '../models/PublicOrderDetail';
import type { PublicPaymentInitiateRequestRequest } from '../models/PublicPaymentInitiateRequestRequest';
import type { PublicPaymentInitiateResponse } from '../models/PublicPaymentInitiateResponse';
import type { PublicPaymentStatusResponse } from '../models/PublicPaymentStatusResponse';
import type { PublicRoomDetail } from '../models/PublicRoomDetail';
import type { PublicRoomListItem } from '../models/PublicRoomListItem';
import type { PublicTableReservationCreateRequest } from '../models/PublicTableReservationCreateRequest';
import type { PublicTableReservationDetail } from '../models/PublicTableReservationDetail';
import type { PublicTableResolve } from '../models/PublicTableResolve';
import type { PublicTenantConfig } from '../models/PublicTenantConfig';
import type { PublicTenantTheme } from '../models/PublicTenantTheme';
import type { SignedUploadRequestRequest } from '../models/SignedUploadRequestRequest';
import type { SignedUploadResponse } from '../models/SignedUploadResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ApiService {
    /**
     * List Hotel Bookings
     * ADM-BKG-001: Staff view listing hotel bookings with status and date filters.
     * @returns AdminBookingListItem
     * @throws ApiError
     */
    public static apiV1AdminBookingsList(): CancelablePromise<Array<AdminBookingListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/bookings',
        });
    }
    /**
     * Check In Booking Guest
     * ADM-BKG-004: Front desk guest check-in arrival ceremony assigning physical room.
     * @param id
     * @param requestBody
     * @returns AdminBookingListItem
     * @throws ApiError
     */
    public static apiV1AdminBookingsCheckInCreate(
        id: string,
        requestBody: AdminBookingCheckInRequest,
    ): CancelablePromise<AdminBookingListItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/bookings/{id}/check-in',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get Room Bookings Timeline
     * ADM-BKG-002: Timeline matrix of rooms and bookings for date span.
     * @returns AdminTimelineRow
     * @throws ApiError
     */
    public static apiV1AdminBookingsTimelineList(): CancelablePromise<Array<AdminTimelineRow>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/bookings/timeline',
        });
    }
    /**
     * Request Presigned Upload URL
     * ADM-UPL-001: Request pre-signed direct S3 upload URL for staff assets.
     * @param requestBody
     * @returns SignedUploadResponse
     * @throws ApiError
     */
    public static apiV1AdminFilesSignedUploadCreate(
        requestBody: SignedUploadRequestRequest,
    ): CancelablePromise<SignedUploadResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/files/signed-upload',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Kitchen Kanban Orders
     * ADM-KIT-001: Staff Kitchen Kanban board listing active culinary orders.
     * @returns AdminKitchenOrder
     * @throws ApiError
     */
    public static apiV1AdminKitchenOrdersList(): CancelablePromise<Array<AdminKitchenOrder>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/kitchen/orders',
        });
    }
    /**
     * Update Kitchen Order Status
     * ADM-KIT-002: Transition kitchen order status with fulfillment matrix validation.
     * @param id
     * @param requestBody
     * @returns AdminKitchenOrder
     * @throws ApiError
     */
    public static apiV1AdminKitchenOrdersStatusPartialUpdate(
        id: string,
        requestBody?: PatchedAdminKitchenOrderStatusUpdateRequest,
    ): CancelablePromise<AdminKitchenOrder> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/admin/kitchen/orders/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Admin Menu Items
     * ADM-MNU-001 & ADM-MNU-002: List and create menu dishes in dining catalog.
     * @returns AdminMenuItem
     * @throws ApiError
     */
    public static apiV1AdminMenuItemsList(): CancelablePromise<Array<AdminMenuItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/menu/items',
        });
    }
    /**
     * Create Menu Item
     * ADM-MNU-001 & ADM-MNU-002: List and create menu dishes in dining catalog.
     * @param requestBody
     * @returns AdminMenuItem
     * @throws ApiError
     */
    public static apiV1AdminMenuItemsCreate(
        requestBody: AdminMenuItemCreateUpdateRequest,
    ): CancelablePromise<AdminMenuItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/menu/items',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update Menu Item
     * ADM-MNU-003: Update dish details, price, recipe, allergens, or station.
     * @param id
     * @param requestBody
     * @returns AdminMenuItem
     * @throws ApiError
     */
    public static apiV1AdminMenuItemsUpdate(
        id: string,
        requestBody: AdminMenuItemCreateUpdateRequest,
    ): CancelablePromise<AdminMenuItem> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/v1/admin/menu/items/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Table Reservations
     * ADM-TAB-003 & ADM-TAB-004: Scheduled dining table reservations.
     * @returns AdminTableReservationListItem
     * @throws ApiError
     */
    public static apiV1AdminReservationsList(): CancelablePromise<Array<AdminTableReservationListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/reservations',
        });
    }
    /**
     * Create Table Reservation
     * ADM-TAB-003 & ADM-TAB-004: Scheduled dining table reservations.
     * @param requestBody
     * @returns AdminTableReservationListItem
     * @throws ApiError
     */
    public static apiV1AdminReservationsCreate(
        requestBody: AdminTableReservationCreateRequest,
    ): CancelablePromise<AdminTableReservationListItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/reservations',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Admin Room Inventory
     * ADM-ROM-001 & ADM-ROM-002: List and create physical room units in property inventory.
     * @returns AdminRoomListItem
     * @throws ApiError
     */
    public static apiV1AdminRoomsList(): CancelablePromise<Array<AdminRoomListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/rooms',
        });
    }
    /**
     * Create Admin Room Unit
     * ADM-ROM-001 & ADM-ROM-002: List and create physical room units in property inventory.
     * @param requestBody
     * @returns AdminRoomListItem
     * @throws ApiError
     */
    public static apiV1AdminRoomsCreate(
        requestBody: AdminRoomCreateRequest,
    ): CancelablePromise<AdminRoomListItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/rooms',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update Room Housekeeping Status
     * ADM-ROM-003: Update room housekeeping status with optimistic concurrency (If-Match).
     * @param roomNumber
     * @param requestBody
     * @returns AdminRoomListItem
     * @throws ApiError
     */
    public static apiV1AdminRoomsStatusPartialUpdate(
        roomNumber: string,
        requestBody?: PatchedAdminRoomStatusUpdateRequest,
    ): CancelablePromise<AdminRoomListItem> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/admin/rooms/{roomNumber}/status',
            path: {
                'roomNumber': roomNumber,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Admin Room Types
     * ADM-CAT-001: Staff view listing all room types across draft and published states.
     * @returns AdminRoomType
     * @throws ApiError
     */
    public static apiV1AdminRoomsTypesList(): CancelablePromise<Array<AdminRoomType>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/rooms/types',
        });
    }
    /**
     * List Services Catalog
     * ADM-SRV-001 & ADM-SRV-002: Service / experience offerings catalog for admin staff.
     * @returns AdminServiceListItem
     * @throws ApiError
     */
    public static apiV1AdminServicesList(): CancelablePromise<Array<AdminServiceListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/services',
        });
    }
    /**
     * Create Service Offering
     * ADM-SRV-001 & ADM-SRV-002: Service / experience offerings catalog for admin staff.
     * @param requestBody
     * @returns AdminServiceListItem
     * @throws ApiError
     */
    public static apiV1AdminServicesCreate(
        requestBody: AdminServiceCreateRequest,
    ): CancelablePromise<AdminServiceListItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/services',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Publish or Unpublish Service
     * ADM-SRV-003: Toggle or update service published status.
     * @param id
     * @param requestBody
     * @returns AdminServiceListItem
     * @throws ApiError
     */
    public static apiV1AdminServicesPublishCreate(
        id: string,
        requestBody?: AdminServicePublishRequest,
    ): CancelablePromise<AdminServiceListItem> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/admin/services/{id}/publish',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Restaurant Tables
     * ADM-TAB-001: Staff view listing physical restaurant tables, capacity and statuses.
     * @returns AdminTableListItem
     * @throws ApiError
     */
    public static apiV1AdminTablesList(): CancelablePromise<Array<AdminTableListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/admin/tables',
        });
    }
    /**
     * Update Table Status
     * ADM-TAB-002: Update table occupancy state (Available, Occupied, Reserved).
     * @param id
     * @param requestBody
     * @returns AdminTableListItem
     * @throws ApiError
     */
    public static apiV1AdminTablesStatusPartialUpdate(
        id: string,
        requestBody?: PatchedAdminTableStatusUpdateRequest,
    ): CancelablePromise<AdminTableListItem> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/admin/tables/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get Member Consent Status
     * MBR-CNS-001: Member privacy consent and GDPR/DPA flags.
     * @returns MemberConsent
     * @throws ApiError
     */
    public static apiV1MemberConsentRetrieve(): CancelablePromise<MemberConsent> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/member/consent',
        });
    }
    /**
     * Update Member Consent Status
     * MBR-CNS-001: Member privacy consent and GDPR/DPA flags.
     * @param requestBody
     * @returns MemberConsent
     * @throws ApiError
     */
    public static apiV1MemberConsentPartialUpdate(
        requestBody?: PatchedMemberConsentUpdateRequest,
    ): CancelablePromise<MemberConsent> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/member/consent',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Member Favorites
     * MEM-FAV-001: List member saved favorites.
     * MEM-FAV-002: Add item to member saved favorites.
     * @param category Filter by category (e.g. stays, experiences, comparisons)
     * @returns MemberFavorite
     * @throws ApiError
     */
    public static apiV1MemberFavoritesList(
        category?: string,
    ): CancelablePromise<Array<MemberFavorite>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/member/favorites',
            query: {
                'category': category,
            },
        });
    }
    /**
     * Add Member Favorite
     * MEM-FAV-001: List member saved favorites.
     * MEM-FAV-002: Add item to member saved favorites.
     * @param requestBody
     * @returns MemberFavorite
     * @throws ApiError
     */
    public static apiV1MemberFavoritesCreate(
        requestBody: MemberFavoriteCreateRequest,
    ): CancelablePromise<MemberFavorite> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/member/favorites',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Remove Member Favorite
     * MEM-FAV-003: Remove item from member saved favorites.
     * @param favoriteId
     * @returns void
     * @throws ApiError
     */
    public static apiV1MemberFavoritesDestroy(
        favoriteId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/v1/member/favorites/{favorite_id}',
            path: {
                'favorite_id': favoriteId,
            },
        });
    }
    /**
     * List Member Notifications
     * MBR-NTF-001: List personal in-app and push notifications.
     * @param unreadOnly Filter to unread notifications only
     * @returns MemberNotification
     * @throws ApiError
     */
    public static apiV1MemberNotificationsList(
        unreadOnly?: boolean,
    ): CancelablePromise<Array<MemberNotification>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/member/notifications',
            query: {
                'unread_only': unreadOnly,
            },
        });
    }
    /**
     * Mark Notification as Read
     * MBR-NTF-002: Mark specific notification as read.
     * @param notificationId
     * @returns MemberNotification
     * @throws ApiError
     */
    public static apiV1MemberNotificationsReadPartialUpdate(
        notificationId: string,
    ): CancelablePromise<MemberNotification> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/member/notifications/{notification_id}/read',
            path: {
                'notification_id': notificationId,
            },
        });
    }
    /**
     * Get Member Profile
     * MBR-PRF-001 / MBR-PRF-002: Member personal profile and preferences.
     * Supports optimistic concurrency via HTTP 'If-Match' header (412 on mismatch).
     * @returns MemberProfile
     * @throws ApiError
     */
    public static apiV1MemberProfileRetrieve(): CancelablePromise<MemberProfile> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/member/profile',
        });
    }
    /**
     * Update Member Profile
     * MBR-PRF-001 / MBR-PRF-002: Member personal profile and preferences.
     * Supports optimistic concurrency via HTTP 'If-Match' header (412 on mismatch).
     * @param requestBody
     * @returns MemberProfile
     * @throws ApiError
     */
    public static apiV1MemberProfilePartialUpdate(
        requestBody?: PatchedMemberProfileUpdateRequest,
    ): CancelablePromise<MemberProfile> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/member/profile',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get Member Referral Info
     * MBR-REF-001: Retrieve member referral link, code, and reward tier balance.
     * @returns MemberReferral
     * @throws ApiError
     */
    public static apiV1MemberReferralRetrieve(): CancelablePromise<MemberReferral> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/member/referral',
        });
    }
    /**
     * List Platform Plans
     * PLT-PLN-001: List platform subscription pricing plans catalog.
     * @returns PlatformPlan
     * @throws ApiError
     */
    public static apiV1PlatformPlansList(): CancelablePromise<Array<PlatformPlan>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/platform/plans',
        });
    }
    /**
     * List Platform Tenants
     * PLT-TEN-001: List managed tenants with filtering and cursor pagination.
     * @returns PlatformTenantItem
     * @throws ApiError
     */
    public static apiV1PlatformTenantsList(): CancelablePromise<Array<PlatformTenantItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/platform/tenants',
        });
    }
    /**
     * Get Platform Tenant Details
     * PLT-TEN-002: Fetch single tenant contract, domains, and status.
     * @param tenantId
     * @returns PlatformTenantDetail
     * @throws ApiError
     */
    public static apiV1PlatformTenantsRetrieve(
        tenantId: string,
    ): CancelablePromise<PlatformTenantDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/platform/tenants/{tenant_id}',
            path: {
                'tenant_id': tenantId,
            },
        });
    }
    /**
     * Update Tenant Status
     * PLT-TEN-003: Update tenant lifecycle status (active, suspended) with audit reason.
     * @param tenantId
     * @param requestBody
     * @returns PlatformTenantStatusUpdateResponse
     * @throws ApiError
     */
    public static apiV1PlatformTenantsStatusPartialUpdate(
        tenantId: string,
        requestBody?: PatchedPlatformTenantStatusUpdateRequestRequest,
    ): CancelablePromise<PlatformTenantStatusUpdateResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/v1/platform/tenants/{tenant_id}/status',
            path: {
                'tenant_id': tenantId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Create Stay Reservation
     * PUB-BKG-002: Creates lodging stay reservation hold/booking.
     * @param requestBody
     * @returns PublicBookingDetail
     * @throws ApiError
     */
    public static apiV1PublicBookingsCreate(
        requestBody: PublicBookingCreateRequest,
    ): CancelablePromise<PublicBookingDetail> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/bookings',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get Booking Details
     * PUB-BKG-003: Retrieves confirmed booking summary by reference & access token.
     * @param reference
     * @returns PublicBookingDetail
     * @throws ApiError
     */
    public static apiV1PublicBookingsRetrieve(
        reference: string,
    ): CancelablePromise<PublicBookingDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/bookings/{reference}',
            path: {
                'reference': reference,
            },
        });
    }
    /**
     * Calculate Stay Quotation
     * PUB-BKG-001: Computes authoritative stay quotation with statutory 18% tax breakdown.
     * @param requestBody
     * @returns PublicBookingQuoteOutput
     * @throws ApiError
     */
    public static apiV1PublicBookingsQuoteCreate(
        requestBody: PublicBookingQuoteInputRequest,
    ): CancelablePromise<PublicBookingQuoteOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/bookings/quote',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get Public Dining Menu
     * PUB-DIN-001: Fetch culinary menu items grouped by category with dietary tags.
     * @returns PublicMenuCategory
     * @throws ApiError
     */
    public static apiV1PublicDiningMenuList(): CancelablePromise<Array<PublicMenuCategory>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/dining/menu',
        });
    }
    /**
     * Place Dining Order
     * PUB-DIN-002: Places a guest dining order (table dine-in, takeaway, room service).
     * @param requestBody
     * @returns PublicOrderDetail
     * @throws ApiError
     */
    public static apiV1PublicDiningOrdersCreate(
        requestBody: PublicOrderCreateRequest,
    ): CancelablePromise<PublicOrderDetail> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/dining/orders',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Track Dining Order
     * PUB-DIN-003: Public order tracking by unguessable tracking token.
     * @param trackingToken
     * @returns PublicOrderDetail
     * @throws ApiError
     */
    public static apiV1PublicDiningOrdersRetrieve(
        trackingToken: string,
    ): CancelablePromise<PublicOrderDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/dining/orders/{trackingToken}',
            path: {
                'trackingToken': trackingToken,
            },
        });
    }
    /**
     * Book Table Reservation
     * PUB-DIN-004: Book dining table reservation for party size, date and slot.
     * @param requestBody
     * @returns PublicTableReservationDetail
     * @throws ApiError
     */
    public static apiV1PublicDiningReservationsCreate(
        requestBody: PublicTableReservationCreateRequest,
    ): CancelablePromise<PublicTableReservationDetail> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/dining/reservations',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Resolve Table by QR Token
     * PUB-DIN-005: Resolves table number and capacity from scanned QR code token.
     * @param qrToken
     * @returns PublicTableResolve
     * @throws ApiError
     */
    public static apiV1PublicDiningTablesRetrieve(
        qrToken: string,
    ): CancelablePromise<PublicTableResolve> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/dining/tables/{qrToken}',
            path: {
                'qrToken': qrToken,
            },
        });
    }
    /**
     * List Curated Experiences
     * PUB-EXP-001: List curated experiences and retreat activities by category.
     * @returns PublicExperience
     * @throws ApiError
     */
    public static apiV1PublicExperiencesList(): CancelablePromise<Array<PublicExperience>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/experiences',
        });
    }
    /**
     * Get Experience Details
     * PUB-EXP-002: Fetch full experience itinerary, inclusions, and duration.
     * @param slug
     * @returns PublicExperience
     * @throws ApiError
     */
    public static apiV1PublicExperiencesRetrieve(
        slug: string,
    ): CancelablePromise<PublicExperience> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/experiences/{slug}',
            path: {
                'slug': slug,
            },
        });
    }
    /**
     * Request Presigned Upload URL
     * PUB-UPL-001: Request pre-signed direct S3 upload URL for guest attachments.
     * @param requestBody
     * @returns SignedUploadResponse
     * @throws ApiError
     */
    public static apiV1PublicFilesSignedUploadCreate(
        requestBody: SignedUploadRequestRequest,
    ): CancelablePromise<SignedUploadResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/files/signed-upload',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Poll Payment Status
     * PUB-PAY-002: Poll asynchronous status of payment transaction.
     * @param paymentId
     * @returns PublicPaymentStatusResponse
     * @throws ApiError
     */
    public static apiV1PublicPaymentsStatusRetrieve(
        paymentId: string,
    ): CancelablePromise<PublicPaymentStatusResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/payments/{paymentId}/status',
            path: {
                'paymentId': paymentId,
            },
        });
    }
    /**
     * Initiate Payment Intent
     * PUB-PAY-001: Initiate M-Pesa STK push or Card PSP payment intent.
     * @param requestBody
     * @returns PublicPaymentInitiateResponse
     * @throws ApiError
     */
    public static apiV1PublicPaymentsInitiateCreate(
        requestBody?: PublicPaymentInitiateRequestRequest,
    ): CancelablePromise<PublicPaymentInitiateResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/v1/public/payments/initiate',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List Published Rooms
     * PUB-CAT-001: List published room types with basic specs and starting rates.
     * @returns PublicRoomListItem
     * @throws ApiError
     */
    public static apiV1PublicRoomsList(): CancelablePromise<Array<PublicRoomListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/rooms',
        });
    }
    /**
     * Get Public Room Details
     * PUB-CAT-003: Fetch full room details, amenities, gallery, and policies.
     * @param slug
     * @returns PublicRoomDetail
     * @throws ApiError
     */
    public static apiV1PublicRoomsRetrieve(
        slug: string,
    ): CancelablePromise<PublicRoomDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/rooms/{slug}',
            path: {
                'slug': slug,
            },
        });
    }
    /**
     * Get Public Tenant Configuration
     * PUB-TEN-001: Fetches active tenant branding, URLs, business type & capabilities.
     * @returns PublicTenantConfig
     * @throws ApiError
     */
    public static apiV1PublicTenantConfigRetrieve(): CancelablePromise<PublicTenantConfig> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/tenant/config',
        });
    }
    /**
     * Get Public Tenant Theme Tokens
     * PUB-TEN-002: Fetches tenant runtime CSS variables & typography tokens.
     * @returns PublicTenantTheme
     * @throws ApiError
     */
    public static apiV1PublicTenantThemeRetrieve(): CancelablePromise<PublicTenantTheme> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/v1/public/tenant/theme',
        });
    }
}
