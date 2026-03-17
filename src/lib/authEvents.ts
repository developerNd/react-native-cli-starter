/**
 * Auth Event Emitter
 * Used to signal auth state changes from the API layer to AuthContext
 * without creating circular dependencies.
 */

type Listener = () => void;

class AuthEventEmitter {
    private listeners: Listener[] = [];

    /** Subscribe to the unauthorized event. Returns an unsubscribe function. */
    onUnauthorized(listener: Listener): () => void {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    /** Emit the unauthorized event (called by the API interceptor on 401). */
    emitUnauthorized() {
        this.listeners.forEach(l => l());
    }
}

export const authEvents = new AuthEventEmitter();
