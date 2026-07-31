/**
 * Auth Event Emitter
 * Used to signal auth state changes from the API layer to AuthContext
 * without creating circular dependencies.
 */

type Listener = () => void;
type ErrorListener = (message: string) => void;
type SubscriptionListener = (data: any) => void;
type PermissionPromptListener = (force?: boolean) => void;
type PermissionResultListener = (status: number) => void;

class AppEventEmitter {
    private authListeners: Listener[] = [];
    private errorListeners: ErrorListener[] = [];
    private subscriptionListeners: SubscriptionListener[] = [];
    private promotionListeners: SubscriptionListener[] = [];
    private notificationPermissionListeners: PermissionPromptListener[] = [];
    private permissionResultListeners: PermissionResultListener[] = [];

    /** Subscribe to promotion modal events. */
    onPromotion(listener: SubscriptionListener): () => void {
        this.promotionListeners.push(listener);
        return () => {
            this.promotionListeners = this.promotionListeners.filter(l => l !== listener);
        };
    }

    /** Emit a promotion modal event. */
    emitPromotion(data: any) {
        this.promotionListeners.forEach(l => l(data));
    }

    /** Subscribe to the unauthorized event. Returns an unsubscribe function. */
    onUnauthorized(listener: Listener): () => void {
        this.authListeners.push(listener);
        return () => {
            this.authListeners = this.authListeners.filter(l => l !== listener);
        };
    }

    /** Emit the unauthorized event (called by the API interceptor on 401). */
    emitUnauthorized() {
        this.authListeners.forEach(l => l());
    }

    /** Subscribe to global errors (network, etc). Returns an unsubscribe function. */
    onError(listener: ErrorListener): () => void {
        this.errorListeners.push(listener);
        return () => {
            this.errorListeners = this.errorListeners.filter(l => l !== listener);
        };
    }

    /** Emit a global error message. */
    emitError(message: string) {
        this.errorListeners.forEach(l => l(message));
    }

    /** Subscribe to subscription expiration events. */
    onSubscriptionExpired(listener: SubscriptionListener): () => void {
        this.subscriptionListeners.push(listener);
        return () => {
            this.subscriptionListeners = this.subscriptionListeners.filter(l => l !== listener);
        };
    }

    /** Emit a subscription expired event with latest company data. */
    emitSubscriptionExpired(data: any) {
        this.subscriptionListeners.forEach(l => l(data));
    }

    /** Subscribe to requests to show the custom notification permission modal. */
    onNotificationPermissionPrompt(listener: PermissionPromptListener): () => void {
        this.notificationPermissionListeners.push(listener);
        return () => {
            this.notificationPermissionListeners = this.notificationPermissionListeners.filter(l => l !== listener);
        };
    }

    /**
     * Emit a request to show the custom notification permission modal.
     * Pass force=true to bypass the "already prompted once" gate (e.g. when
     * manually triggered from the Notification Settings screen).
     */
    emitNotificationPermissionPrompt(force?: boolean) {
        this.notificationPermissionListeners.forEach(l => l(force));
    }

    /** Subscribe to notification permission result updates (after the modal's Enable flow runs). */
    onPermissionResult(listener: PermissionResultListener): () => void {
        this.permissionResultListeners.push(listener);
        return () => {
            this.permissionResultListeners = this.permissionResultListeners.filter(l => l !== listener);
        };
    }

    /** Emit the latest permission status after a request completes. */
    emitPermissionResult(status: number) {
        this.permissionResultListeners.forEach(l => l(status));
    }
}

export const authEvents = new AppEventEmitter();
